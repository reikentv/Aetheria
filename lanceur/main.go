package main

import (
	_ "embed"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync/atomic"
	"time"
)

//go:embed index.html
var page string

const basePort = 47831
const embeddedVersion = "2.2"

func updateBase() string {
	if v := os.Getenv("AETHERIA_UPDATE_URL"); v != "" {
		return v
	}
	return "https://raw.githubusercontent.com/reikentv/Aetheria/main/"
}

func dataDir() string { return filepath.Join(os.Getenv("LocalAppData"), "Aetheria") }

// newer : a > b (comparaison numérique segment par segment, ex. 2.10 > 2.9)
func newer(a, b string) bool {
	pa, pb := strings.Split(a, "."), strings.Split(b, ".")
	for i := 0; i < len(pa) || i < len(pb); i++ {
		var x, y int
		if i < len(pa) {
			x, _ = strconv.Atoi(strings.TrimSpace(pa[i]))
		}
		if i < len(pb) {
			y, _ = strconv.Atoi(strings.TrimSpace(pb[i]))
		}
		if x != y {
			return x > y
		}
	}
	return false
}

func get(url string, to time.Duration) ([]byte, error) {
	c := http.Client{Timeout: to}
	r, err := c.Get(url)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, fmt.Errorf("http %d", r.StatusCode)
	}
	return io.ReadAll(io.LimitReader(r.Body, 64<<20))
}

// loadPage : renvoie la version la plus récente entre celle intégrée et celle du cache,
// après une vérification rapide des mises à jour (silencieuse en cas d'échec).
func loadPage() string {
	dir := dataDir()
	os.MkdirAll(dir, 0o755)
	cachedV, _ := os.ReadFile(filepath.Join(dir, "jeu.version"))
	cv := strings.TrimSpace(string(cachedV))
	best := embeddedVersion
	if cv != "" && newer(cv, best) {
		best = cv
	}
	if b, err := get(updateBase()+"version.json", 3*time.Second); err == nil {
		s := string(b)
		if i := strings.Index(s, `"version"`); i >= 0 {
			rest := s[i+9:]
			if q1 := strings.Index(rest, `"`); q1 >= 0 {
				rest = rest[q1+1:]
				if q2 := strings.Index(rest, `"`); q2 >= 0 {
					rv := strings.TrimSpace(rest[:q2])
					if rv != "" && newer(rv, best) {
						if html, e := get(updateBase()+"index.html", 20*time.Second); e == nil && strings.Contains(string(html), "</html>") && len(html) > 100000 {
							os.WriteFile(filepath.Join(dir, "jeu.html"), html, 0o644)
							os.WriteFile(filepath.Join(dir, "jeu.version"), []byte(rv), 0o644)
							cv = rv
							best = rv
						}
					}
				}
			}
		}
	}
	if best == cv && cv != "" {
		if h, err := os.ReadFile(filepath.Join(dir, "jeu.html")); err == nil && len(h) > 100000 {
			return string(h)
		}
	}
	return page
}

var lastPing int64 // unix nano du dernier signal de vie de la fenêtre
var everPinged int32

func serve(ln net.Listener) {
	mux := http.NewServeMux()
	html := strings.Replace(loadPage(), "</body>", `<script>setInterval(function(){fetch("/ping").catch(function(){})},4000);fetch("/ping").catch(function(){});</script></body>`, 1)
	mux.HandleFunc("/ping", func(w http.ResponseWriter, r *http.Request) {
		atomic.StoreInt64(&lastPing, time.Now().UnixNano())
		atomic.StoreInt32(&everPinged, 1)
		w.Header().Set("Cache-Control", "no-store")
		io.WriteString(w, "aetheria")
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		io.WriteString(w, html)
	})
	http.Serve(ln, mux)
}

func findBrowser() string {
	var roots []string
	for _, k := range []string{"ProgramFiles(x86)", "ProgramFiles", "LocalAppData"} {
		if v := os.Getenv(k); v != "" {
			roots = append(roots, v)
		}
	}
	rel := []string{
		`Microsoft\Edge\Application\msedge.exe`,
		`Google\Chrome\Application\chrome.exe`,
		`BraveSoftware\Brave-Browser\Application\brave.exe`,
	}
	for _, r := range rel {
		for _, root := range roots {
			p := filepath.Join(root, r)
			if _, err := os.Stat(p); err == nil {
				return p
			}
		}
	}
	return ""
}

func openWindow(url string) bool {
	b := findBrowser()
	if b == "" {
		return false
	}
	profile := filepath.Join(os.Getenv("LocalAppData"), "Aetheria", "profil")
	os.MkdirAll(profile, 0o755)
	cmd := exec.Command(b, "--app="+url, "--user-data-dir="+profile, "--window-size=1400,900",
		"--no-first-run", "--no-default-browser-check", "--disable-features=Translate", "--autoplay-policy=no-user-gesture-required")
	return cmd.Start() == nil
}

func openDefault(url string) {
	exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
}

func main() {
	ln, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", basePort))
	if err != nil {
		// déjà lancé ? on rouvre simplement une fenêtre sur l'instance existante
		url := fmt.Sprintf("http://127.0.0.1:%d/", basePort)
		c := http.Client{Timeout: 2 * time.Second}
		if r, e := c.Get(url + "ping"); e == nil {
			b, _ := io.ReadAll(r.Body)
			r.Body.Close()
			if string(b) == "aetheria" {
				if !openWindow(url) {
					openDefault(url)
				}
				return
			}
		}
		ln, err = net.Listen("tcp", "127.0.0.1:0")
		if err != nil {
			return
		}
	}
	url := fmt.Sprintf("http://%s/", ln.Addr().String())
	go serve(ln)
	if !openWindow(url) {
		openDefault(url)
	}
	start := time.Now()
	for {
		time.Sleep(5 * time.Second)
		if atomic.LoadInt32(&everPinged) == 0 {
			if time.Since(start) > 90*time.Second {
				return
			}
			continue
		}
		if time.Since(time.Unix(0, atomic.LoadInt64(&lastPing))) > 150*time.Second {
			return
		}
	}
}
