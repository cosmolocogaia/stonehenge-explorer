# Licences and credits

You may use, change and share this project, also for money. Say where it came from.

## This project
© 2026 Eduardo Besai Santana.

- **Code**: the [MIT licence](https://opensource.org/license/mit). The full text is in the file `LICENSE`.
- **Texts and pictures** (the reports, the rules, this page, and the pictures in `analysis/figures/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

A credit can be as short as this: “Stonehenge Explorer” by Eduardo Besai Santana, CC BY 4.0, with a link to the project.

## Parts that belong to others
These keep their own licences.

- **Outlines of the stones** (`core/survey-data.mjs`, `data/sources/johnson-stone-plan.jpg`): Anthony Johnson, [“Stone Plan”](https://commons.wikimedia.org/wiki/File:Stone_Plan.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Changed: traced, simplified to eight corners, some made narrower to fit published weights, turned to true north.
- **Places taken from the map** (Station Stones 91 and 93, the Heel Stone's direction, scale and true north): © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). If you publish a database made from these numbers, that licence asks you to share it on the same terms.
- **Petrie's plan of 1880** (`data/sources/petrie-1880-plate-1.jpg`): public domain, scan by the British Library.
- **The stars** (`core/star-data.mjs`, `data/sources/bsc5.dat.gz`): Yale Bright Star Catalogue, 5th revised edition, D. Hoffleit and W. H. Warren Jr., 1991. Free to use; please name it.
- **The constellation figures and names** (`core/star-data.mjs`, `data/sources/d3-celestial-lines.json`, `d3-celestial-names.json`): [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn. BSD 3-Clause, notice below. Changed: each corner is tied to its star in the catalogue.
- **The sky** (`SKY` in `core/glsl/world.mjs`): adapted from [three.js](https://github.com/mrdoob/three.js), `Sky.js`. MIT, notice below.
- **A small noise function** (`h12` in `core/glsl/world.mjs`, and `gradient`, which came with the sky): “Hash without Sine” by David Hoskins. MIT, notice below.

The books, papers and measurements behind the numbers are listed in [Sources and credits](data/SOURCES.md).

## Notice for the borrowed code
Copyright © 2010-2026 three.js authors

Copyright (c) 2014 David Hoskins

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Notice for the constellation figures
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
