package main

import (
	"html/template"
	"log"
	"net/http"
	"os"
	"strings"
)

type App struct{ Name, Category, Icon, Tone, Description string }

var demoApps = []App{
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

var apps = []App{
	{"Production Q", "Production", "speedometer2", "blue", ""},
	{"Production Planning", "Production", "calendar3", "blue", ""},
	{"Recipes", "Production", "journal-text", "blue", ""},
	{"Profitability", "Business", "graph-up-arrow", "purple", ""},
	{"Material Resource Planning", "Production", "boxes", "blue", ""},
	{"Coil Test", "Quality & safety", "clipboard2-check", "green", ""},
	{"Coil Test Container", "Quality & safety", "archive", "green", ""},
	{"Coil Map", "Production", "map", "blue", ""},
	{"Lookup", "Resources", "search", "orange", ""},
	{"Claim", "Business", "file-earmark-text", "purple", ""},
	{"Document Scanning", "Resources", "printer", "orange", ""},
	{"Master Codes", "Resources", "list-columns", "orange", ""},
	{"Query Reports", "Business", "bar-chart-line", "purple", ""},
	{"Data Transfer", "Resources", "database", "orange", ""},
	{"DMS - Environmental", "Quality & safety", "tree", "green", ""},
	{"DMS - Safety", "Quality & safety", "shield-check", "green", ""},
	{"Calculations", "Resources", "calculator", "orange", ""},
	{"Paint", "Production", "droplet", "blue", ""},
	{"Purchase Order", "Business", "bag-check", "purple", ""},
	{"Orders", "Business", "receipt", "purple", ""},
	{"Blend", "Production", "palette", "blue", ""},
	{"Shipping", "Business", "truck", "purple", ""},
	{"Invoice", "Business", "file-earmark-spreadsheet", "purple", ""},
	{"RRS", "Resources", "arrow-repeat", "orange", ""},
	{"Employee", "Resources", "person-badge", "orange", ""},
	{"Audit", "Quality & safety", "clipboard-check", "green", ""},
	{"Receiving", "Business", "box-seam", "purple", ""},
	{"Precoat Links", "Resources", "link-45deg", "orange", ""},
	{"Programmers", "Resources", "terminal", "orange", ""},
	{"Settings", "Resources", "gear", "orange", ""},
}

type View struct {
	Apps            []App
	Category, Query string
	Demos           []App
	Categories      []string
}

var page = template.Must(template.ParseFiles("portal.html"))

func registerRoutes() {
	http.HandleFunc("/coilzone/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/coilzone/" {
			http.NotFound(w, r)
			return
		}
		http.ServeFile(w, r, "CoilZone.html")
	})
	http.Handle("/assets/", http.StripPrefix("/assets/", http.FileServer(http.Dir("dist/assets"))))
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		v := View{Category: r.FormValue("category"), Query: r.FormValue("q"), Demos: demoApps, Categories: []string{"Production", "Quality & safety", "Business", "Resources"}}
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
