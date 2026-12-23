// Vector trace of the un-bent cup print (stand-in until the owner supplies the original artwork). argv: in.png out.svg
import sharp from 'sharp'; import potrace from 'potrace'; import fs from 'node:fs'
const [,,src,out]=process.argv
const buf=await sharp(src).resize(4260,null,{kernel:'lanczos3'}).blur(11).threshold(128).png().toBuffer()
potrace.trace(buf,{turdSize:900,optTolerance:1.2,alphaMax:1.15},(e,svg)=>{ if(e) throw e
  fs.writeFileSync(out,svg.replace(/fill="black"/,'fill="currentColor"').replace(/ stroke="none"/,'')); console.log(svg.length)})
