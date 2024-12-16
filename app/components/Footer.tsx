"use client"

import Link from "next/link";
import { Fragment, useState } from "react";

export default function Footer() {
    const pages = [
        {
            name: "about",
            link: "/about",
        },
        {
            name: "pricing",
            link: "/pricing",
        },
        {
            name: "work",
            link: "/work",
        },
        {
            name: "contact",
            link: "/contact",
        },
    ];

    const [hoveredIndex, setHoveredIndex] = useState<null | number>(null)
    return (
        <div className="min-h-screen flex flex-col tracking-wide">
            <div className="flex-grow" />
            <footer className="w-full bg-[#CFCFC6] text-[#151515] lg:rounded-t-2xl flex-shrink-0 min-h-[30rem]">
                <div className="w-full p-4">
                    <div className="w-full flex flex-col lg:flex-row justify-between">
                        <h1 className="font-coolvetica text-3xl lg:text-5xl pl-7">
                            LET’S ILLUMINATE <span className="font-serif italic pr-2">YOUR</span> IDEAS
                        </h1>

                        <div className="flex flex-col gap-1 mt-2 lg:mt-0">
                            <h1 className="font-bold text-md font-coolvetica">CONTACTS</h1>
                            <a href="mailto:someone@gmail.com" className="uppercase text-sm">someone@gmail.com</a>
                            <p className="text-sm">+87 98 1123 497</p>
                        </div>
                        <div className="flex flex-col gap-1 mt-2 lg:mt-0">
                            <h1 className="font-bold text-md font-coolvetica pr-7">SOCIALS</h1>
                            <a href="#" className="uppercase text-sm">BEHANCE</a>
                            <a href="#" className="uppercase text-sm">DISCORD</a>
                            <a href="#" className="uppercase text-sm">X</a>
                        </div>
                    </div>

                    <div className="mt-4 lg:mt-8 pl-7">
                        <div className="space-x-2 flex flex-col lg:flex-row justify-between">
                            <div className="space-x-10">
                                {pages.map((v, index) => (
                                    <Fragment key={index}>
                                        <Link
                                            href={v.link}
                                            className={`uppercase font-bold transition-opacity duration-500 text-md text-[#151515BF] ${
                                                hoveredIndex !== null && hoveredIndex !== index
                                                    ? "opacity-50"
                                                    : "opacity-100"
                                            }`}
                                            onMouseEnter={() => setHoveredIndex(index)}
                                            onMouseLeave={() => setHoveredIndex(null)}
                                        >
                                            {v.name}
                                        </Link>
                                    </Fragment>
                                ))}
                            </div>
                            <h1 className="font-bold font-coolvetica text-xl mt-2 lg:mt-0 pr-7 text-[#151515BF] tracking-wider">LUMNOS™</h1>
                        </div>
                    </div>
                </div>
                <div className="p-4 pb-20">
                    <h1 className="font-coolvetica text-[20vw] whitespace-nowrap text-[#151515] text-center mt-[-10vw] mb-[-8vw] pointer-events-none">
                        LET’S TALK
                    </h1>
                    <div
                        className="mt-[2rem] bg-[#CFCFC6] p-4 flex justify-between text-[#151515BF] text-md font-coolvetica px-7">
                    <button onClick={() => {
                        }}>PRIVACY POLICY
                        </button>
                        <span>COPYRIGHT © ACO 2024</span>
                        <div className="flex gap-1">
                            <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>BACK TO TOP</button>
                            <svg data-name="1-Arrow Up" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"
                                 className="w-6 h-4 self-center">
                                <path
                                    d="m26.71 10.29-10-10a1 1 0 0 0-1.41 0l-10 10 1.41 1.41L15 3.41V32h2V3.41l8.29 8.29z"/>
                            </svg>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}