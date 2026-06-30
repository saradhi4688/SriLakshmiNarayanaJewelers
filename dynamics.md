You are a senior Full-Stack Software Architect and Engineer. Your task is to build a **fully dynamic, production-ready Jewelry Store Management System**. Do **not** use any hardcoded/static data. Every piece of data must be stored, retrieved, and synchronized from the database and cloud services in real time.

## Existing Requirements

* Cloudinary integration has already been completed.
* The project uses Neon PostgreSQL as the primary database.
* The public website already displays products.

Your task is to complete and improve the Admin & Employee Management System while maintaining clean architecture, scalability, and security.

---

# 1. Role-Based Access Control (RBAC)

There are only two roles:

## Admin

Admin has complete control over the application.

Admin permissions:

* View all products.
* Add products.
* Edit products.
* Delete products.
* Upload new product images.
* Replace product images.
* Delete product images.
* Manage every product category.
* Create new employees.
* Edit employee details.
* Delete employees.
* Reset employee passwords/passkeys.
* Change employee roles (if additional roles are added in the future).
* View complete audit logs.
* View employee activities.
* Access every dashboard feature.

---

## Employee

Employees can:

* View all products.
* Add products.
* Edit product details.
* Delete products.
* Upload images.
* Replace images.
* Delete images.
* Manage product categories.

Employees **cannot**:

* Create employees.
* Delete employees.
* Modify employee accounts.
* Access employee management.
* Change roles.
* Access admin-only controls.

---

# 2. Employee Management

Only Admin can manage employees.

Employee information should include:

* User ID (auto-generated)
* Full Name
* Username
* Email (optional if supported)
* Role
* Passkey/Password (securely hashed)
* Created Date
* Last Login
* Account Status (Active / Disabled)

Admin should be able to:

* Create employee
* Delete employee
* Edit employee
* Activate/Deactivate employee
* Reset password/passkey

Every employee change must immediately update:

* Neon Database
* Admin Dashboard
* Employee Management Table
* Audit Logs

No page refresh should be required.

---

# 3. Product Management

Both Admin and Employee should see **every product currently visible on the public website**.

The dashboard must dynamically load products directly from Neon Database.

Supported operations:

* Add product
* Edit product
* Delete product
* Move product between categories
* Update stock
* Update price
* Update description
* Update specifications
* Update availability
* Upload multiple images
* Delete images
* Replace images

Changes must instantly update:

* Public Website
* Admin Dashboard
* Employee Dashboard
* Neon Database
* Audit Logs

No hardcoded product list should exist.

---

# 4. Category Management

Categories must also be dynamic.

Admin and Employees should be able to:

* Add categories
* Rename categories
* Delete categories (with proper validation)
* Reorder categories (optional)

Every category change must instantly reflect throughout the application.

---

# 5. Cloudinary Synchronization

Cloudinary must remain the single source of truth for product images.

When a product image is uploaded:

* Upload image to Cloudinary.
* Save Cloudinary Public ID and URL in Neon Database.
* Display immediately on website and dashboards.

When replacing an image:

* Delete old image from Cloudinary.
* Upload new image.
* Update Neon Database.
* Update UI instantly.

When deleting an image:

* Remove image from Cloudinary.
* Remove its record from Neon Database.
* Update every page immediately.

There must never be orphaned images in Cloudinary.

---

# 6. Audit Logs

Every important action must be recorded.

Examples:

Employee:

* Logged in
* Logged out

Products:

* Created
* Updated
* Deleted

Categories:

* Created
* Updated
* Deleted

Employees:

* Created
* Updated
* Deleted

Images:

* Uploaded
* Deleted
* Replaced

Each audit log should contain:

* Timestamp
* User ID
* User Name
* Role
* Action Type
* Entity Type
* Entity ID
* Previous Value (if applicable)
* New Value (if applicable)
* IP Address (optional)
* Device Information (optional)

Audit logs should update live without refreshing.

---

# 7. Real-Time Synchronization

Every modification should automatically propagate across the application.

Examples:

If Admin edits a product:

✓ Public Website updates instantly.
✓ Employee Dashboard updates instantly.
✓ Admin Dashboard updates instantly.
✓ Database updates instantly.
✓ Audit Logs update instantly.

If Employee edits a product:

✓ Same behavior.

If Admin creates an employee:

✓ Employee list updates instantly.
✓ Database updates instantly.
✓ Audit logs update instantly.

The application should never require manual refreshes to reflect changes.

---

# 8. Database Integrity

Neon PostgreSQL should be the only persistent data source.

All CRUD operations must:

* Use transactions where appropriate.
* Validate data.
* Maintain foreign key relationships.
* Prevent duplicate records.
* Handle rollback on failure.

---

# 9. Backend API

Implement clean REST APIs (or improve existing ones) for:

Authentication

Employee Management

Product Management

Category Management

Cloudinary Image Management

Audit Logs

Dashboard Statistics

Every API must include:

* Validation
* Error handling
* Authentication
* Authorization
* Proper HTTP status codes
* Clean response structure

---

# 10. Frontend Requirements

No static arrays.

No placeholder products.

No hardcoded employees.

No hardcoded categories.

Everything must be fetched dynamically from APIs.

Use:

* Loading states
* Empty states
* Error states
* Optimistic UI updates where appropriate
* Responsive design
* Modern UI/UX
* Proper form validation

---

# 11. Security

Implement production-grade security:

* JWT Authentication
* Password hashing (bcrypt/Argon2)
* Role-based middleware
* Protected API routes
* Input validation
* SQL injection protection
* XSS protection
* Secure file upload validation
* Cloudinary credential protection
* Environment variables for secrets

---

# 12. Performance

Ensure the application is optimized:

* Lazy loading where applicable
* Efficient database queries
* Pagination for large datasets
* Image optimization
* Caching where beneficial
* Proper indexing in Neon Database

---

# 13. Final Goal

Deliver a fully dynamic, production-ready application where:

* Public website, Admin Dashboard, Employee Dashboard, Neon Database, Cloudinary, and Audit Logs remain synchronized in real time.
* No hardcoded/static data exists anywhere in the application.
* Every CRUD operation is reflected immediately across all relevant interfaces.
* Admin has exclusive employee management privileges, while both Admin and Employees have full product management capabilities.
* The codebase is modular, scalable, maintainable, secure, and ready for deployment.
