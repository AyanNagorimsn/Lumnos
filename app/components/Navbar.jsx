const Navbar = () => {
  return (
    <nav className="flex justify-between my-5 mx-8">
      <div className="flex gap-8 ">
        <button>Home</button>
        <button>About</button>
        <button>Work</button>
        <button>Contact</button>
      </div>

      <h1 className="text-2xl">
        LUMNOS<sup>TM</sup>
      </h1>
    </nav>
  );
};

export default Navbar;
