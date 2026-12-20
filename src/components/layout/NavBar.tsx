"use client";

import Link from "next/link";
import type { Session } from "next-auth";
import { signIn, signOut, useSession } from "next-auth/react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Offcanvas from "react-bootstrap/Offcanvas";
import { USER_ROLE } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";
import { SITE_NAME } from "@/constants/site";

const NAV_LINKS = [
   { href: ROUTES.questions, label: "Questions" },
   { href: ROUTES.cloze, label: "Cloze Passages" },
   { href: ROUTES.mockTest, label: "Mock Tests" },
   { href: ROUTES.profile, label: "Your Profile" },
];

export default function NavBar() {
   const { data: session, status } = useSession();

   return (
      <Navbar expand="lg" bg="light" data-bs-theme="light">
         <Container fluid>
            <Navbar.Brand as={Link} href={ROUTES.home} className="customFont">
               {SITE_NAME}
            </Navbar.Brand>

            {status !== "loading" && <NavMenu session={session}/>}
         </Container>
      </Navbar>
   );
}

function NavMenu({ session }: { session: Session | null }) {
   return (
      <>
         <Navbar.Toggle/>

         <Navbar.Offcanvas placement="end">
            <Offcanvas.Header closeButton>
               <Offcanvas.Title>Navigation</Offcanvas.Title>
            </Offcanvas.Header>

            <Offcanvas.Body>
               {session && <NavLinks isAdmin={session.user.role === USER_ROLE.admin}/>}
               <Nav className="ms-auto">
                  {session ? <LogOutButton email={session.user.email}/> : <LogInButton/>}
               </Nav>
            </Offcanvas.Body>
         </Navbar.Offcanvas>
      </>
   );
}

function NavLinks({ isAdmin }: { isAdmin: boolean }) {
   return (
      <Nav>
         {NAV_LINKS.map(({ href, label }) => (
            <Nav.Link key={href} as={Link} href={href}>{label}</Nav.Link>
         ))}
         {isAdmin &&
            <Nav.Link as={Link} href={ROUTES.admin} className="text-danger fw-bold">Admin Portal</Nav.Link>
         }
      </Nav>
   );
}

function LogInButton() {
   return (
      <button className="btn btn-danger btn-sm acctBtn ms-lg-2" onClick={() => signIn()}>
         Log In
      </button>
   );
}

function LogOutButton({ email }: { email: string }) {
   return (
      <>
         <Navbar.Text>
            Welcome,&nbsp;<strong>{email}</strong>
         </Navbar.Text>
         <button className="btn btn-danger btn-sm acctBtn ms-lg-2" onClick={() => signOut()}>
            Log Out
         </button>
      </>
   );
}
