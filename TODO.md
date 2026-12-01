# Laksam IT Knowledge & Paper House Management System — TODO

## Completed
- [x] Analyze requirements, Global AI Instructions, and image assets
- [x] Clarify requirements and finalize project plan
- [x] Phase 1: Workspace & packages initialization
- [x] Phase 2: Backend models, Better Auth, RBAC, and MockDataSeeds
- [x] Phase 3: Backend controllers, routes, Cloudinary & Open-Meteo weather services
- [x] Phase 4: Frontend theme (Navy & Ice Blue), i18n (EN/BN), TanStack Query, shadcn/ui primitives
- [x] Phase 5: Public pages, Navbar, Footer, Login/Forgot Password modal, Floating `+` POS & 80mm Thermal Invoice
- [x] Phase 6: Admin Panel (Dashboard, Products, Services, Courses, Students, Users, Site Settings)
- [x] Phase 7: End-to-end verification (API, auth, seeding, production build)


## New Commands and Requirements

- [x] in the Owner Panel date range date input change the date inputs to shadcn ui date input
- [x] in the owner panel the admin can't make himselft or other admins an assistant if there is only one admin left on the system. make this fix.
- [x] I can't upload images for any user nor the hero image in the in the owner panel to cloudinary. this error shows up " Invalid Signature 9af9976687c287733d799e7bf888b06c4c08f3a4. String to sign - 'folder=laksam_it_house/users&timestamp=1796107009&transformation=f_auto,q_auto'". fix this issue and tell me why this happend. *(Fixed: `server/.env.local` still held the old `CLOUDINARY_API_SECRET` and shadowed `server/.env` in local dev; synced `server/.env.local` and verified `uploadImageBuffer` succeeds)*
- [x] every password input should have show hide toggle with eye icon in the password input field on the far right side.
- [x] for changing password in the user management it is required to enter previous password and new password with another confirmation field. make the modal like this. and work like this. 
- [x] if  i click on user icon in the navbar the dropdown reveals but the whole page shift to the left and right after each click. tell why and fix this. I just undo this change so make it again with professional code.

