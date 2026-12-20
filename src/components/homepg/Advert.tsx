"use client";

import { BadgeInfo, BookmarkX, BookOpenText, CalendarPlus2, ChartNoAxesCombined, ListTodo } from "lucide-react";
import Link from "next/link";
import Card from "react-bootstrap/Card";
import Col from "react-bootstrap/Col";
import Row from "react-bootstrap/Row";
import { ROUTES } from "@/constants/routes";

const FEATURES = [
   {
      Icon: ListTodo,
      title: "MCQ Questions",
      description: "Over 1000 original MCQ questions across many categories",
   },
   {
      Icon: BookOpenText,
      title: "Cloze Passages",
      description: "Wide selection of vocabulary words tested",
   },
   {
      Icon: ChartNoAxesCombined,
      title: "Progress Tracking",
      description: "Keeps track of how many questions you've attempted",
   },
   {
      Icon: BadgeInfo,
      title: "Clear Definitions",
      description: "Clear English definitions for all words",
   },
   {
      Icon: BookmarkX,
      title: "Redo Wrong Questions",
      description: "Allows you to redo wrong questions from before",
   },
   {
      Icon: CalendarPlus2,
      title: "In Line With MOE Syllabus",
      description: "All the latest tested words, phrases and expressions",
   },
];

export default function Advert() {
   return (
      <>
         <Row className="mt-3">
            {FEATURES.map(({ Icon, title, description }) => (
               <Col key={title} md={6} lg={4} className="mb-3">
                  <Card body className="h-100 bg-success-subtle border-0 shadow-sm">
                     <Card.Title><Icon/></Card.Title>
                     <Card.Subtitle className="my-3">{title}</Card.Subtitle>
                     <Card.Text className="text-muted">{description}</Card.Text>
                  </Card>
               </Col>
            ))}
         </Row>

         <Row>
            <Col>
               View our free
               <Link href={ROUTES.demoMcq} className="btn btn-outline-primary mx-1 fw-bold">
                  Demo MCQ Questions
               </Link> or
               <Link href={ROUTES.demoCloze} className="btn btn-outline-primary mx-1 fw-bold">
                  Demo Cloze Passage
               </Link>.
            </Col>
         </Row>
      </>
   );
}
