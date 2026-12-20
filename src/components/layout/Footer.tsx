import Link from "next/link";
import React from "react";
import Col from "react-bootstrap/Col";
import Row from "react-bootstrap/Row";
import { ROUTES } from "@/constants/routes";
import { SITE_NAME, SUPPORT_EMAIL } from "@/constants/site";

export default function Footer() {
   return (
      <footer className="container-fluid bg-light py-3 mt-auto" style={{ fontSize: "13px" }}>
         <Row>
            <FooterSection title="About Us">
               <p className="text-secondary m-0">
                  An interactive english learning website for 🇸🇬 Singapore 🧑‍🎓 primary school students.
               </p>
            </FooterSection>
            <FooterSection title="Quick Links">
               <ul className="list-unstyled text-secondary m-0">
                  <li><Link href={ROUTES.home}>Home</Link></li>
                  <li><Link href={ROUTES.profile}>Profile</Link></li>
               </ul>
            </FooterSection>
            <FooterSection title="Contact Info">
               <p className="text-secondary m-0">
                  Email: <Link href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</Link>
               </p>
            </FooterSection>
         </Row>
         <Row>
            <Col className="text-center">
               <p className="text-secondary m-0">
                  &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
               </p>
            </Col>
         </Row>
      </footer>
   );
}

function FooterSection({ title, children }: { title: string; children: React.ReactNode }) {
   return (
      <Col md={4} className="mb-3">
         <h6>{title}</h6>
         {children}
      </Col>
   );
}
