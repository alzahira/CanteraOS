## Application structure
- Keep the interactive club prototype in `src/features/cantera` and mount it from the index route; role switching is a demo view state, not authentication.
- Use in-memory React state for this explicitly local prototype and keep seed data and count/payment helpers in a browser-safe module so rules can be tested without a service.
- Define visual roles in `src/styles.css` and interactive variants in the shared Button so both panels share one design system.
