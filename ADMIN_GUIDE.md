# S&H Auto Finder — Admin Guide

Quick reference for approved **S&H Auto Finder** team members using `/admin`.

## Signing In
1. Go to `/admin/login`.
2. Click **Continue with Google** and select your approved Gmail account.
3. Only Gmail accounts added under **Team Access** can enter the dashboard.

## 1. Add or Edit a Car (`/admin/cars`)
1. Open **Cars** in the sidebar and click **Add New Car**.
2. Choose **For Sale** (single GMD price) or **For Rental** (daily, weekly, and monthly GMD rates).
3. Enter the vehicle title (the URL slug auto-generates), make, model, year, condition, mileage, fuel, transmission, engine size, body type, color, location, and description.
4. Check all applicable features (or add custom features).
5. Drag and drop photos into the **Photos & Cover Selection** box:
   - Photos are automatically resized and compressed to WebP for fast mobile loading.
   - Use the arrow buttons or drag cards to reorder.
   - Click **Set Cover** to choose the main photo shown in search results.
6. Set **Availability Status** (`Available`, `Reserved`, `Sold`, `Rented`), optionally toggle **Featured Vehicle** (shows on Home page), and toggle **Published (Live)** when ready.
7. Click **Create Vehicle** or **Save Changes**.

**Quick Actions on `/admin/cars`:**
- Click **Published / Draft** to toggle live visibility.
- Click the **Star** button to feature/unfeature on the Home page.
- Change status inline from the dropdown.
- Use **Duplicate** to clone a listing as a Draft, or **Delete** (with confirmation).

## 2. Manage Rental Requests (`/admin/rental-requests`)
- New requests are highlighted in **red** and counted on the Dashboard.
- Filter by **Status**, **Pickup Date**, or search by customer name/phone/car.
- Click any row (or **Open**) to open the detail drawer:
  - Tap **Contact on WhatsApp** or **Call Customer** to follow up immediately.
  - Add internal **Private Admin Notes** and click **Save Notes**.
  - Update status along the flow: `New` → `Contacted` → `Confirmed` → `Completed` / `Cancelled`.
    - Setting **Confirmed** automatically marks the car as **`Rented`** on the public site.
    - Setting **Completed** or **Cancelled** automatically returns the car to **`Available`**.

## 3. Manage Enquiries & Car Requests (`/admin/enquiries`)
- View both **General Enquiries** and custom **Request a Car** submissions (with wanted make, model, year range, and GMD budget).
- Update status (`New`, `Contacted`, `Closed`) and follow up via WhatsApp or phone.

## 4. Manage Team Access (`/admin/team`) — *Super Admin Only*
- Enter a team member's Gmail address, choose **Staff** or **Super Admin**, and click **Add Member**.
- Change roles using the dropdown or click **Remove** to revoke access immediately.
- **Staff** accounts cannot see or open Team Access.

## 5. Update Site Settings (`/admin/settings`)
Edit WhatsApp number, phone, email, address (also updates the embedded map), opening hours, social links, Home hero tagline/subtitle, customer testimonials, and USD/EUR reference exchange rates. Click **Save Settings** to publish changes immediately.

## 6. Activity Log (`/admin/activity-log`)
Review the latest 100 admin actions (logins, car changes, rental status updates, settings updates, and team changes).
