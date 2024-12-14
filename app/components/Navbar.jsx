import Image from "next/image";

import Logo from "@/public/images/logo.png";

const Navbar = () => {
  return (
    <nav className="flex justify-between my-5 mx-4">
      <div className="flex gap-8 text-md font-bold">
        <button>HOME</button>
        <button>ABOUT</button>
        <button>WORK</button>
        <button>CONTACT</button>
      </div>

      <h1 className="text-2xl">
        <Image src={Logo} alt="LOGO" width={130} />
      </h1>
    </nav>
  );
};

export default Navbar;
