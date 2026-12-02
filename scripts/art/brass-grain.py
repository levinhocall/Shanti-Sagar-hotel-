from PIL import Image
from random import Random
from math import cos,pi
r=Random(89)
im=Image.new('RGB',(128,128))
im.putdata([(v,v,v) for y in range(128) for x in range(128) for v in [round(155+20*cos(y*.72+cos(x*pi/64)) +r.randrange(-9,10))]])
im.save('/tmp/brass-grain.png')
