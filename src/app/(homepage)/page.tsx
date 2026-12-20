import { CircleUserRound, FileText, FlaskConical, NotebookPen } from "lucide-react";
import Link from "next/link";
import Col from "react-bootstrap/Col";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import { auth } from "@/auth";
import PageHeading from "@/components/common/PageHeading";
import Advert from "@/components/homepg/Advert";
import Sunbirds from "@/components/homepg/Sunbirds";
import { ROUTES } from "@/constants/routes";
import { BASE_URL } from "@/constants/site";

// Next.js requires a literal here (1 hour, in seconds)
export const revalidate = 3600;

const LOGGED_IN_LINKS = [
   { href: ROUTES.questions, label: "Questions", Icon: NotebookPen, variant: "primary" },
   { href: ROUTES.cloze, label: "Cloze Passages", Icon: FileText, variant: "primary" },
   { href: ROUTES.mockTest, label: "Mock Tests", Icon: FlaskConical, variant: "primary" },
   { href: ROUTES.profile, label: "Your Profile", Icon: CircleUserRound, variant: "success" },
];

export default async function HomePage() {
   const session = await auth();

   return (
      <Container>
         <PageHeading>Revise for the PSLE English Paper</PageHeading>

         <Row>
            <Col lg={7} md={8} sm={10} className="mx-auto">
               <Sunbirds/>
               {session && <LoggedInLinks/>}
            </Col>
         </Row>

         {!session && <Advert/>}

         <p className="text-white">{BASE_URL}</p>
      </Container>
   );
}

function LoggedInLinks() {
   return (
      <div className="d-flex flex-column gap-3 mt-3">
         {LOGGED_IN_LINKS.map(({ href, label, Icon, variant }) => (
            <Link
               key={href}
               className={`btn btn-lg btn-${variant} d-flex align-items-center justify-content-center`}
               href={href}
            >
               <Icon className="me-2"/>{label}
            </Link>
         ))}
      </div>
   );
}
