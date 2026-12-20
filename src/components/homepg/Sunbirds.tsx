"use client";

import Image from "next/image";
import Carousel from "react-bootstrap/Carousel";
import sunbirdA from "../../../public/A.jpg";
import sunbirdB from "../../../public/B.jpg";
import sunbirdC from "../../../public/C.jpg";

const SLIDE_INTERVAL_MS = 3000;

const SUNBIRD_PICTURES = [sunbirdA, sunbirdB, sunbirdC];

export default function Sunbirds() {
   return (
      <Carousel interval={SLIDE_INTERVAL_MS} controls={false} className="shadow">
         {SUNBIRD_PICTURES.map((picture, idx) => (
            <Carousel.Item key={picture.src}>
               <Image
                  src={picture}
                  alt={`Picture of a bird ${idx + 1}`}
                  sizes="100vw"
                  style={{ width: "100%", height: "auto" }}
               />
            </Carousel.Item>
         ))}
      </Carousel>
   );
}
