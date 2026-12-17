# Precoat Metals portal design preview

This demo shows two proposed home pages: the employee application directory and CoilZone, the customer workspace. Both use sample data and run on your computer.

## Quick preview on Windows

1. Sign in to GitHub with an account that has access to [coxtom88/precoat-portal-demo](https://github.com/coxtom88/precoat-portal-demo). If the link shows a 404, ask the repository owner for access.
2. Open PowerShell in the folder where you want the demo, then run the commands below. Each HTML file opens a standalone preview in your default browser.

```powershell
git clone https://github.com/coxtom88/precoat-portal-demo.git
cd precoat-portal-demo
Start-Process ".\Precoat Portal.html"
Start-Process ".\CoilZone.html"
```

If Git is unavailable, choose **Code → Download ZIP** on the repository page, extract the ZIP, and double-click the same two HTML files. The standalone previews work offline once downloaded.

## Three-minute walkthrough

- **Employee portal.** Search for **Shipping**, star it, and select **Favorites**. Clear the search and toggle Favorites off to see the full directory again.
- **Delayed order.** Expand **Interactive demos** and open **Order Tracking**. Select coil **CL-2418** on order **SO-4218Q** to see why shipment is blocked. Choose **Passed**, enter inspection findings, save the reinspection, then select **Release coil for shipment**.
- **CoilZone.** In the customer preview, leave the account filters at their defaults and search for **CL-2418**. Expand **In Stock** or **Orders** to explore the customer navigation. CoilZone uses a separate sample dataset from the employee workflow.
- **Compare themes.** Use **Dark mode** in the upper-right corner of either page. Each portal remembers its own setting.

## Optional: run the Go server

For the server-backed demo, use Go 1.22 or later, Node.js 22.12 or later, and pnpm. From the cloned repository folder, run:

```powershell
pnpm install
pnpm run build
go run . -demo
```

Keep that PowerShell window open while viewing the [employee portal](http://127.0.0.1:8787/) and [CoilZone](http://127.0.0.1:8787/coilzone/). Press **Ctrl+C** in the window to stop the server.
