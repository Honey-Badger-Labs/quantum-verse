# Science policy

Quantum Verse is allowed to be beautiful and strange. It is not allowed to mislead.

## Labels

| Label | Use it when | Example |
|---|---|---|
| Observed | Experiments or instruments have seen it directly | Red blood cells; single electrons building two-slit fringes |
| Model-dependent | It follows from measurements through a well-tested theory | Quarks and gluons inside a proton |
| Artistic interpretation | No theory or measurement says what it looks like | The Planck-scale foam |

A stage can show a procedural shape and still be **Observed** if its `drawn` line says the shape is procedural.

## Rules

- Every stage cites at least one source in `data/sources.json`, and every source says which claim it supports.
- Every stage has a `drawn` line saying what is procedural, exaggerated or not to scale.
- Sizes are stated as ranges or with "about" where the thing varies (hairs, viruses). Exact constants come from CODATA (NIST).
- The ruler's numbers are checked by `tests/atlas.test.mjs` against the cited values.
- Quantum ideas are explained in plain terms without claiming more than the physics says: entanglement sends no messages; measurement gives one outcome with odds set by the wave; nobody knows what happens at the Planck length.

## Known simplifications

- The journey moves through scale, not into one object. Each stage shows something typical of that size (a hair holds no blood cells; a coronavirus carries RNA, not the DNA of the next stage).
- Particles are glowing points; real atoms and particles have no colour, and the colours are artistic except where a stage says otherwise (the atom's colours show the sign of the wavefunction; the light waves' colours match their wavelengths).
- The fingertip's ridges, the hair's scales, the virus's spikes and the cells' placement are procedural. The red cells use Evans and Fung's measured profile.
- The atom's clouds are sampled exactly from hydrogen's 1s, 2p, 3d z² and 3d xy probability densities, then each is scaled to fill the frame. At true scale the 3d clouds are several times wider than the 1s, and the nucleus would be invisible.
- The two-slit scene's slit spacing and wave sizes are chosen for clarity; where the dots land follows the two-slit formula (cos² fringes inside a single-slit envelope).
- In the tunnelling scene a fifth of the packet gets through, far more than in most real barriers.
- The entanglement scene shows the idea, not an experiment: colours stand for spin results, and which side gets which is random each round.
- The nucleus's packing, the quarks' paths, the gluon flux tubes and the flickering quark–antiquark pairs are pictures of the theory, not images.
- Quantum fields are drawn as three sheets; real fields fill all of space.
- The dive from the quark scale to the Planck length (sixteen powers of ten) is mostly empty on purpose: nothing is known to live there.
- The Planck foam is an artistic picture of Wheeler's idea that spacetime fluctuates at the smallest scales.

## Sources still to read

The sources were chosen from well-known references, but the build environment could not open the web, so the pages themselves have not been read. Before this goes public, open each link in `data/sources.json` and confirm it says what its `supports` line claims. Flag anything that does not as `CHECK:` in the pull request.
