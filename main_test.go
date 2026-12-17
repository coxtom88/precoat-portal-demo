package main

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestDirectory(t *testing.T) {
	registerRoutes()
	for _, tc := range []struct {
		url      string
		fragment bool
		cards    int
	}{{"/", false, 9}, {"/?category=Reporting&q=production", true, 1}, {"/?q=missing-app", true, 0}} {
		r := httptest.NewRequest("GET", tc.url, nil)
		if tc.fragment {
			r.Header.Set("HX-Request", "true")
		}
		w := httptest.NewRecorder()
		http.DefaultServeMux.ServeHTTP(w, r)
		if w.Code != 200 || strings.Count(w.Body.String(), `class="app"`) != tc.cards || strings.Contains(w.Body.String(), "<!doctype html>") == tc.fragment {
			t.Fatal(tc.url, w.Code)
		}
	}
}
