# Motion
## Description
Web 2D Physics engine under development - enabled by HTML Canvas.
Currently, inaccurate, using explicit euler integration for calculation of position and velocity.
This increases energy compared to conserved amount.
TO-DO:
Implement velocity verlet, best balance for orbits.
Following SI units for calculation, relating CSS viewport pixels to meters.
Also, assuming each second passing to be each second passing in calculations, by checking refresh rates.
1 second -> 60 frames on a 60 Hz monitor
1 meter -> ___ CSS viewport pixels