package main

import (
	"html/template"
	"log"
	"net/http"
	"os"
	"strings"
)

type App struct{ Name, Category, Icon, Tone, Description string }

var apps = []App{
	{"Order Entry", "Order management", "clipboard-plus", "blue", "Create and review customer orders."},
	{"Production Reports", "Reporting", "bar-chart-line", "green", "Explore production totals and line performance."},
	{"Coil Inventory", "Operations", "layers", "purple", "Look up coils and available inventory."},
	{"Customer Master", "Data maintenance", "people", "orange", "Maintain customer accounts and contacts."},
	{"Order Tracking", "Order management", "truck", "blue", "Follow orders from entry to shipment."},
	{"Quality Reports", "Reporting", "clipboard-check", "green", "Review inspection results and quality trends."},
	{"Line Schedule", "Operations", "calendar3", "purple", "View upcoming runs by coating line."},
	{"Coating Specs", "Data maintenance", "droplet", "orange", "Find coating systems and finish specifications."},
	{"Shipment Reports", "Reporting", "box-seam", "green", "Review shipment history and delivery totals."},
}

type View struct {
	Apps            []App
	Category, Query string
	Categories      []string
}

var page = template.Must(template.ParseFiles("portal.html"))

func registerRoutes() {
	http.Handle("/assets/", http.StripPrefix("/assets/", http.FileServer(http.Dir("dist/assets"))))
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		v := View{Category: r.FormValue("category"), Query: r.FormValue("q"), Categories: []string{"Reporting", "Data maintenance", "Order management", "Operations"}}
		for _, a := range apps {
			if (v.Category == "" || a.Category == v.Category) && strings.Contains(strings.ToLower(a.Name+" "+a.Description+" "+a.Category), strings.ToLower(strings.TrimSpace(v.Query))) {
				v.Apps = append(v.Apps, a)
			}
		}
		name := "portal.html"
		if r.Header.Get("HX-Request") == "true" {
			name = "results"
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		if err := page.ExecuteTemplate(w, name, v); err != nil {
			log.Print(err)
		}
	})
}

func main() {
	registerRoutes()
	addr := "127.0.0.1:8080"
	if len(os.Args) > 1 && os.Args[1] == "-demo" {
		addr = "127.0.0.1:8787"
	}
	log.Println("Portal at http://" + addr)
	log.Fatal(http.ListenAndServe(addr, nil))
}
