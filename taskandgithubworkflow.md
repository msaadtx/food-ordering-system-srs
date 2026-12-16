# QAU Food Hub – Team Task Allocation and Development Workflow

## 1. Project Team

This project was developed collaboratively by three team members:

| Team Member | Name | Main Responsibility |
|---|---|---|
| Member 1 | Muhammad Saad | Project planning, Admin and Vendor modules, backend integration |
| Member 2 | Muhammad Faheem | Frontend development, authentication and product catalog |
| Member 3 | Shahzad Hussain | Shopping cart, checkout and order management |

---

## 2. Individual Responsibilities and Contributions

### 2.1 Muhammad Saad

**Primary Responsibility: Project Planning, Administration and Vendor Management**

#### A. Project Documentation
Saad was responsible for preparing the initial project planning and major introductory sections of the Software Requirements Specification (SRS).

Tasks included:

- Project purpose and introduction.
- Background of the existing food-ordering system.
- Identification of issues in the existing system.
- Problem statement.
- Project scope.
- Technological review.
- Selection of the process model.
- Project management plan.
- Overall use-case diagram.
- Class diagrams.

#### B. Backend Development

Saad developed the administrative and vendor management functionality.

**Administrator Module:**
- Administrator authentication and authorization.
- Administrator dashboard.
- Food hut management.
- Vendor account management.
- Product management.
- Order management.
- CRUD operations for administrative resources.
- Vendor activation and deactivation.

**Vendor Module:**
- Vendor authentication and authorization.
- Vendor dashboard.
- Management of assigned food hut products.
- Adding new products.
- Updating product information.
- Deleting products.
- Managing product availability.
- Viewing incoming orders.
- Updating order statuses.

#### C. Database and Backend Configuration

- MongoDB connection configuration.
- Database seed data.
- Initial food hut and product data.
- Administrator account creation script.
- Vendor account creation script.
- Integration of administrator and vendor routes.
- Integration of backend modules into the main server.

---

### 2.2 Muhammad Faheem

**Primary Responsibility: Frontend Development, Authentication and Product Catalog**

#### A. System Documentation

Faheem was responsible for the system-description and functional-requirements sections.

Tasks included:

- Product perspective.
- Product functions.
- User classes.
- Operating environment.
- System constraints related to the product.
- Functional requirements.
- Use-case descriptions.
- Sequence diagrams.
- Use-case diagrams.

#### B. Frontend Development

Faheem worked on the main user-facing website.

Pages and components included:

- Home page.
- About page.
- Explore food page.
- Food huts page.
- Login page.
- Signup page.
- Shared frontend styling.
- Responsive layouts.
- Frontend JavaScript functionality.

#### C. Backend Development

Faheem implemented the authentication and product catalog functionality.

**Authentication Module:**
- Student registration.
- Student login.
- User authentication.
- Current-user information.
- Logout functionality.
- Authentication controller and routes.

**Catalog Module:**
- Retrieving food huts.
- Retrieving food products.
- Connecting catalog functionality with the frontend.

#### D. Database Models

Faheem worked on the initial database models, including:

- User model.
- Hut model.
- Product model.

---

### 2.3 Shahzad Hussain

**Primary Responsibility: Shopping Cart, Checkout and Order Management**

#### A. System Documentation

Shahzad was responsible for requirements verification and supporting documentation.

Tasks included:

- Non-functional requirements.
- System constraints.
- Assumptions and dependencies.
- Testing documentation.
- Definitions and acronyms.
- References.
- Project overview.
- Activity diagrams.
- Use-case diagrams.

#### B. Shopping Cart Module

Shahzad developed the shopping cart functionality.

Tasks included:

- Creating the cart model.
- Retrieving the student's cart.
- Adding products to the cart.
- Updating product quantities.
- Removing individual cart items.
- Clearing the cart.
- Connecting cart functionality with the frontend.

#### C. Checkout and Order Management

Shahzad developed the order-processing functionality.

Tasks included:

- Creating the order model.
- Implementing order creation.
- Processing checkout requests.
- Managing order information.
- Generating order numbers.
- Retrieving student orders.
- Implementing order cancellation.
- Supporting multiple food huts in the ordering process.
- Implementing order status management.
- Connecting order functionality with the frontend.

#### D. Database Models

Shahzad contributed to the cart and order-related database models, including:

- Cart model.
- Order model.
- Counter model.

---

## 3. Shared Responsibilities

Although each member had separate responsibilities, the project was developed collaboratively.

All three members contributed to:

- Reviewing project requirements.
- Discussing system functionality.
- Maintaining consistency between requirements and implementation.
- Reviewing diagrams and documentation.
- Coordinating frontend and backend integration.
- Testing the application.
- Identifying and resolving integration issues.
- Reviewing the final project before submission.

---

## 4. Project Development Workflow

The team followed a modular development approach. Work was divided among the three members so that each member could develop assigned modules independently.

### Phase 1: Project Planning and Requirement Analysis

1. The team identified the problem with traditional university food ordering.
2. The project scope and objectives were defined.
3. Functional and non-functional requirements were documented.
4. The system's user roles were identified:
   - Student
   - Vendor
   - Administrator
5. The team divided documentation and development responsibilities.

### Phase 2: Frontend Development

Faheem primarily developed the frontend pages using HTML, CSS, Tailwind CSS and JavaScript.

The frontend included the student-facing pages and the main interface required to interact with the application.

### Phase 3: Backend and Database Development

The backend was developed using Node.js, Express.js and MongoDB.

Development responsibilities were divided by functionality:

- Faheem: Authentication and product catalog.
- Shahzad: Cart and order management.
- Saad: Administrator and vendor management, database configuration and backend integration.

### Phase 4: Module Integration

The independently developed modules were brought together into the main application.

The integration included:

1. Connecting frontend pages with backend API endpoints.
2. Integrating authentication and role-based access.
3. Connecting database models with their controllers.
4. Registering routes in the main Express server.
5. Integrating student, vendor and administrator functionality.
6. Checking communication between the modules.

### Phase 5: Testing and Verification

The team used testing to verify the main application workflows.

Important areas included:

- Student registration and login.
- Authentication and authorization.
- Food hut and product retrieval.
- Shopping cart operations.
- Checkout and order creation.
- Vendor product management.
- Vendor order management.
- Administrator management operations.
- Database connectivity.

### Phase 6: GitHub Collaboration and Final Integration

Git and GitHub were used to manage individual contributions and combine the project.

Each member maintained their own work in a separate branch. The branches were pushed to the shared GitHub repository.

Pull Requests were then used to review and merge the contributions into the main branch.

---

## 5. Git and GitHub Branch Workflow

The team used separate branches to avoid directly mixing individual work during development.

### Branches Used

| Team Member | Branch | Purpose |
|---|---|---|
| Faheem | `faheem-code/mvc` | Faheem's frontend, authentication and catalog work |
| Shahzad | `shahzad/integrated-work` | Integrated Faheem's work with Shahzad's cart and order functionality |
| Saad | `saad/integrated-work` | Integrated the existing main project with Saad's administrator and vendor functionality |
| Main Repository | `main` | Final integrated project |

### Integration Sequence

The integration process followed this sequence:

1. Faheem pushed his work to `faheem-code/mvc`.
2. Faheem's branch was submitted through a Pull Request and merged into `main`.
3. Shahzad created an integration branch based on Faheem's work.
4. Shahzad added cart and order functionality.
5. Shahzad pushed `shahzad/integrated-work`.
6. Shahzad's Pull Request was reviewed and merged into `main`.
7. Saad created an integration branch based on the updated `main`.
8. Saad added his administrator and vendor functionality, database configuration and supporting files.
9. Saad pushed `saad/integrated-work`.
10. Saad's contribution was prepared for integration into `main` through a Pull Request.

### GitHub Workflow Diagram

```text
             Shared GitHub Repository
                        |
                        |
                Faheem's Branch
               faheem-code/mvc
                        |
                        v
                 Pull Request
                        |
                        v
                      MAIN
                        ^
                        |
                 Pull Request
                        |
                        |
              Shahzad's Branch
             shahzad/integrated-work
                        |
              Faheem + Shahzad Work


                      MAIN
                        ^
                        |
                 Pull Request
                        |
                        |
                Saad's Branch
              saad/integrated-work
                        |
              Existing Main Work
              + Saad's Contribution
```

**Final objective:** All three members' contributions are integrated into one working project through the `main` branch.

---

## 6. Final Division of Technical Work

| Project Component | Responsible Member |
|---|---|
| Project planning and introductory SRS | Saad |
| System description and functional requirements | Faheem |
| Non-functional requirements and testing documentation | Shahzad |
| Main student frontend pages | Faheem |
| Student authentication | Faheem |
| Product catalog | Faheem |
| Shopping cart | Shahzad |
| Checkout and order processing | Shahzad |
| Order model and counter | Shahzad |
| Administrator dashboard and functionality | Saad |
| Vendor dashboard and functionality | Saad |
| Food hut administration | Saad |
| Vendor management | Saad |
| Database configuration and seed data | Saad |
| Main server integration | Saad |
| Final integration and review | All three members |

---

## 7. Conclusion

QAU Food Hub was developed through collaborative work among Muhammad Saad, Muhammad Faheem and Shahzad Hussain.

Each member was assigned specific documentation and technical responsibilities. The project was developed in separate modules and integrated using Git and GitHub.

Faheem focused on the frontend, authentication and product catalog; Shahzad focused on shopping cart, checkout and order management; and Saad focused on administration, vendor management, database configuration and integration.

The use of separate branches and Pull Requests helped the team maintain individual contributions while bringing all modules together into a unified university food-ordering system.
