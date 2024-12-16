import Image from "next/image";
import Slide1 from "../../public/images/slide1.webp";
import Slide2 from "../../public/images/slide5.webp";
import Slide3 from "../../public/images/slide4.webp";

const Slider = () => {
  return (
    <div className="slider" style={{ "--quantity": 10 }}>
      <div className="item" style={{ "--position": 1 }}>
        <Image src={Slide1} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 2 }}>
        <Image src={Slide2} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 3 }}>
        <Image src={Slide3} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 4 }}>
        <Image src={Slide1} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 5 }}>
        <Image src={Slide2} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 6 }}>
        <Image src={Slide3} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 7 }}>
        <Image src={Slide1} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 8 }}>
        <Image src={Slide2} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 9 }}>
        <Image src={Slide3} alt="Work Slide Image" />
      </div>
      <div className="item" style={{ "--position": 10 }}>
        <Image src={Slide1} alt="Work Slide Image" />
      </div>
    </div>
  );
};

export default Slider;
