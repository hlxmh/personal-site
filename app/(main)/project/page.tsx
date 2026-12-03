"use client";
// TODO eventually TS all this
import { Grid } from './grid';
import { Cursor } from './cursor';
import { useEffect, useRef, useState } from 'react';

// i feel bad about this but there's no good way to get overflow on the body/html as far as i can tell
import 'styles/project.css'

export default function Project() {
	const [title, setTitle] = useState("");
	const gridRef = useRef<HTMLDivElement>(null);
	const cursorRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!gridRef.current || !cursorRef.current) return;

		const grid = new Grid(gridRef.current);
		const cursor = new Cursor(cursorRef.current);
		// change cursor text status when hovering a grid item
		const handleMouseEnter = (itemTitle: string, itemDesc: string) => {
			cursor.DOM.text.textContent = itemTitle;
			cursor.DOM.desc.textContent = itemDesc;
			setTitle(itemTitle);
		};
		const handleMouseLeave = () => {
			cursor.DOM.text.textContent = '';
			cursor.DOM.desc.textContent = '';
			setTitle('');
		};

		grid.on('mouseEnterItem', handleMouseEnter);
		grid.on('mouseLeaveItem', handleMouseLeave);

		return () => {
			grid.off('mouseEnterItem', handleMouseEnter);
			grid.off('mouseLeaveItem', handleMouseLeave);
			grid.destroy();
			cursor.destroy();
		};
	  }, []);

  return (
	<main className="project-page h-full">
			<div className="flex w-full h-full items-center">
				{/* mess with text size, default looks fine too */}
				{/* TODO animate, should be h1 */}
				<h2 className="m-0 text-[8vw] uppercase opacity-75">
					<span>{title}</span>
				</h2>
				<div ref={gridRef} className="grid grid-cols-[repeat(50,_2%)] grid-rows-[repeat(50,_2%)] absolute w-[120%] h-[120%] top-[-10%] left-[-10%] will-change-transform" style={{ perspective: "1000px" }}>
					{/* TODO refactor to Link component?, or make own custom component.... */}
					{/* max col: 41, max row: 39 */}
					<a href="/sound" className="grid-item col-[14_/_span_10] row-[15_/_span_12]"
					data-title="ascii music player" 
					data-desc="built in react using react-youtube for audio and thumbnails, jimp to sample full-color ascii, and splitting to support transitions." >
						<span aria-hidden="true" className="project-screen bg-[url('/ascii.png')]" />
						<span className="sr-only">ASCII music player</span>
					</a>
					<a href="https://github.com/hlxmh/image-pdf-test" className="grid-item col-[29_/_span_10] row-[1_/_span_12]"
					data-title="client image, server pdf" 
					data-desc="server side printing POC, uses ngx-capture for screenshots, pdfkit to handle pdfs, and express for the server." >
						<span aria-hidden="true" className="project-screen bg-[url('/pdf-test.png')]" />
						<span className="sr-only">Client image, server PDF</span>
					</a>
					<a href="/project/os161" className="grid-item col-[25_/_span_10] row-[17_/_span_12]"
					data-title="os161" 
					data-desc="an operating system written for school in c and occasionally assembly, ran on wsl2 docker. supports concurrency and mem management." >
						<span aria-hidden="true" className="project-screen bg-[url('/os161.png')]" />
						<span className="sr-only">OS/161</span>
					</a>
					<a href="/project/hydra" className="grid-item col-[5_/_span_10] row-[30_/_span_12]"
					data-title="terminal hydra" 
					data-desc="a text implementation of the hydra card game. written in c++, featuring the mvc model and the observer design pattern." >
						<span aria-hidden="true" className="project-screen bg-[url('/hydra.png')]" />
						<span className="sr-only">Terminal Hydra</span>
					</a>
					<a
						href="https://blog.playstation.com/2025/04/23/new-ps5-system-software-update-features-audio-focus-and-the-return-of-the-classic-console-ui-customizations/"
						className="grid-item col-[32_/_span_10] row-[32_/_span_12]"
						data-title="PlayStation 30th Anniversary Themes"
						data-desc="theme functionality added to the ps5 with a collection showcasing the past generations of consoles"
					>
						<span aria-hidden="true" className="project-screen bg-[url('/playstation-30th-anniversary.webp')]" />
						<span className="sr-only">PlayStation 30th Anniversary Themes</span>
					</a>
				</div>
			</div>
		{/* TODO add a background, make more readable */}
		<div ref={cursorRef} className="cursor absolute w-full h-full top-0 left-[30px] pointer-events-none z-50" aria-hidden="true">
			<span className="cursor-title absolute top-0 text-md uppercase text-black"></span>
			<span className="cursor-desc absolute top-8 left-[20px] text-sm uppercase w-1/4 text-slate-800"></span>
		</div>
	</main>
  );
}
