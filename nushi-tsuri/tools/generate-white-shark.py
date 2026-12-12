"""Draw the great white's yaw atlas. Run with Python, NumPy, SciPy and Pillow.

Coordinates are in brush units relative to the fish. The four projections
describe foreshortening on the way from broadside to head-on. The opposite
flank gets its own lighting, skin markings and tooth alignment. The eighth
drawing is used for the unhooked, open-mouth pose. Prints registration data
for fish-additions so the upper lip always follows the line.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import distance_transform_edt, gaussian_filter, label

S = 2
# Fish projected length, caudal peduncle, dorsal outline, ventral outline,
# irregular pigmentation boundary, eye, nostril, five gill slits, mouth.
VIEWS = [
    dict(length=330, tail=(41, 84), dorsal=(184, 51, 1),
         top=[(38,82),(50,78),(64,76),(89,68),(135,56),(177,50),(213,49),(240,51),(264,55),(283,61),(298,66),(314,72),(327,78),(330,81)],
         bottom=[(38,88),(53,90),(90,96),(131,108),(174,118),(205,122),(234,120),(262,114),(280,110),(298,107),(307,104),(314,94),(328,86),(330,81)],
         white=[(38,87),(61,87),(91,91),(126,96),(150,96),(167,101),(185,103),(210,99),(229,102),(244,99),(257,101),(269,96),(284,95),(289,89),(300,85),(313,84),(330,81)],
         eye=(297,78,3.85), nose=(317,84), gill=(236,67,31,6.1),
         upper=[(278,100),(282,98),(292,95),(303,93),(314,93)],
         lower=[(278,100),(289,98),(301,98),(310,99),(314,93)], lip=(312,92),
         near=[(236,103),(225,112),(202,136),(181,151),(178,151),(189,133),(195,113),(206,103),(222,99)],
         far=[(243,105),(224,139),(219,141),(215,124),(217,110)]),
    dict(length=281, tail=(36, 85), dorsal=(150,47,.88),
         top=[(32,83),(47,78),(67,69),(105,55),(146,45),(177,43),(210,46),(234,54),(254,62),(269,71),(278,78),(281,83)],
         bottom=[(32,90),(56,94),(81,102),(114,117),(157,126),(187,128),(221,122),(244,116),(261,109),(267,98),(279,88),(281,83)],
         white=[(32,88),(65,91),(93,98),(113,99),(144,107),(166,106),(182,109),(211,104),(223,101),(231,94),(242,89),(272,86),(281,83)],
         eye=(239,80,4.5), nose=(264,87), gill=(178,66,36,6.6),
         upper=[(220,105),(225,101),(236,97),(249,95),(262,96),(268,100)],
         lower=[(220,105),(229,104),(248,105),(261,106),(268,100)], lip=(257,95),
         near=[(178,108),(161,125),(128,150),(101,161),(99,159),(119,137),(125,119),(139,108),(159,105)],
         far=[(220,112),(228,129),(239,148),(238,151),(221,142),(200,123),(195,113)]),
    dict(length=203, tail=(31,87), dorsal=(100,42,.63),
         top=[(28,84),(43,72),(59,57),(87,44),(117,39),(144,42),(168,50),(188,64),(198,75),(203,87)],
         bottom=[(28,90),(42,96),(62,113),(89,126),(112,133),(141,134),(164,129),(185,120),(195,110),(201,99),(203,87)],
         white=[(28,89),(51,98),(78,103),(94,109),(116,108),(129,100),(142,94),(160,93),(181,91),(198,90),(203,87)],
         eye=(144,82,5), nose=(164,90), gill=(93,68,37,6),
         upper=[(132,113),(140,104),(153,100),(167,98),(180,100),(188,105),(191,111)],
         lower=[(132,113),(142,114),(165,116),(178,116),(188,114),(191,111)], lip=(172,98),
         near=[(100,108),(82,126),(51,141),(17,160),(15,159),(31,143),(53,119),(67,112),(83,109)],
         far=[(175,110),(184,124),(214,151),(224,156),(222,152),(207,132),(186,111)]),
    dict(length=102, tail=None, dorsal=(51,40,.54),
         top=[(0,87),(4,68),(13,54),(28,43),(51,39),(74,43),(89,54),(98,68),(102,87)],
         bottom=[(0,87),(4,104),(13,118),(27,130),(51,135),(75,130),(89,118),(98,104),(102,87)],
         white=[(0,95),(10,99),(24,94),(36,95),(51,96),(66,95),(78,94),(92,99),(102,95)],
         eye=(10,82,4.1), nose=(27,92), gill=None,
         upper=[(15,116),(20,109),(33,103),(51,101),(69,103),(82,109),(87,116)],
         lower=[(15,116),(25,120),(39,122),(51,123),(63,122),(77,120),(87,116)], lip=(51,101),
         near=[(22,106),(7,122),(-12,131),(-35,140),(-48,148),(-49,147),(-37,131),(-17,115),(1,107)],
         far=[(80,106),(95,122),(114,131),(137,140),(150,148),(151,147),(139,131),(119,115),(101,107)]),
]
OPEN = dict(VIEWS[0], top=[(38,82),(50,78),(64,76),(89,68),(135,56),(177,50),(213,49),(240,51),(264,55),(286,59),(312,64),(325,69),(330,73)],
            bottom=[(38,88),(53,90),(90,96),(131,108),(174,118),(205,122),(234,120),(266,118),(293,118),(305,117),(309,112),(309.3,94),(313,89),(326,80),(330,73)],
            white=VIEWS[0]['white'][:-3]+[(300,82),(313,79),(330,73)], eye=(297,76,3.85), nose=(317,78),
            upper=[(278,100),(283,95),(293,90),(305,87),(314,87)],
            lower=[(278,100),(289,105),(299,109),(306,110),(309,111)], lip=(312,86))


def curve(points, x):
    """A single-valued contour without overshoot at the nose or tail."""
    xx, yy = zip(*points)
    return PchipInterpolator(xx, yy)(np.clip(x, xx[0], xx[-1]))


def ramp(f, stops):
    return np.stack([np.interp(f, [a[0] for a in stops], channel)
                     for channel in zip(*(a[1] for a in stops))], axis=-1)


def gauss(x):
    return np.exp(-x*x)


def smooth_path(points):
    p = np.asarray(points)
    t = np.arange(len(p))
    q = np.linspace(0, t[-1], len(p)*12)
    return np.array([PchipInterpolator(t, c)(q) for c in p.T]).T


class Brush:
    """Shade each shape in local coordinates, then ink the finer details."""
    w, h, left, top = 416, 192, 60, 12

    def __init__(self, frame, view, reverse):
        self.rev = reverse
        self.i = view
        self.angle = view
        self.face = 1 if view==3 else 0
        self.v = OPEN if frame == 7 else VIEWS[view]
        self.rng = np.random.default_rng(5125+frame)
        self.canvas = Image.new('RGBA', (S*self.w, S*self.h))
        self.Y, self.X = np.indices((S*self.h, S*self.w))/S
        self.Y -= self.top
        self.X -= self.left
        self.fleck = self.rng.normal(size=self.X.shape)
        self.cloud = gaussian_filter(self.fleck, (2*S, 4*S))*S*10
        self.grain = self.fleck*4 + self.cloud*1.65

    def pt(self, x, y):
        return round((x+self.left)*S), round((y+self.top)*S)

    def line(self, points, colour, weight=1):
        path = smooth_path(points) if len(points)>2 else points
        ImageDraw.Draw(self.canvas).line([self.pt(*p) for p in path], colour,
                                         max(1, round(weight*S)), joint='curve')

    def oval(self, x, y, rx, ry, colour):
        ImageDraw.Draw(self.canvas).ellipse((*self.pt(x-rx,y-ry), *self.pt(x+rx,y+ry)), colour)

    def patch(self, mask, rgb):
        data = np.zeros((*mask.shape, 4), dtype=np.uint8)
        data[mask,:3] = np.clip(rgb, 0, 255)
        data[mask,3] = 255
        layer = Image.fromarray(data)
        self.canvas.alpha_composite(layer)

    def blade(self, points, style='fin'):
        """Lit edge and shaded, gently ridged interior of one fin."""
        p = smooth_path([*points, points[0]])
        m = Image.new('1', self.canvas.size)
        ImageDraw.Draw(m).polygon([self.pt(*pt) for pt in p], fill=1)
        mask = np.array(m, dtype=bool)
        x, y = self.X[mask], self.Y[mask]
        d = distance_transform_edt(mask)[mask]/S
        u = (x-x.min())/max(1,np.ptp(x))
        v = (y-y.min())/max(1,np.ptp(y))
        base = 22+77*np.tanh(d/6) + 27*gauss((d-1.5)/.66)
        base += 8*np.sin(x*.76+y*.52) * np.exp(-d/5) + self.grain[mask]
        if style=='tail':
            base += 9*u+20*np.sin(v*5) + 26*gauss((v-.48)/.034)
            base += 18*gauss((u-.58+.39*np.abs((v-.48)*2))/.04)
            base += 4*np.sin(330*v+14*u)
            base += 24*gauss((d-2)/.8)*u
        elif style=='dorsal':
            base += 33*u + 15*v + 15*np.sin(4*u-2*v)
            base += 8*np.sin(160*u-45*v) * (1-u)
            base += 17*gauss((u-.21-.51*v)/.036)
            base += 58*gauss((d-1.7)/.66)*u
        elif style in ('near','far'):
            base += 14+21*np.sin(v*3) + 70*gauss((d-2.4)/1.1)*v
            leading = (1-u if style=='near' and points[0][0]<points[2][0] else u)
            base += 22*np.sin(5*leading+4*v-3) + 7*np.sin(181*v+132*leading)
            base += 19*gauss((v+.88*leading-.73)/.064)
            base *= .48+.52*np.clip(5*(.98-v),0,1)
            if style=='far':
                base *= .65
        rgb = ramp(base,[(10,(7,15,23)),(55,(26,40,54)),(100,(59,81,98)),
                         (140,(110,136,147)),(185,(189,206,212))])
        self.patch(mask, rgb)

    def fins(self):
        v = self.v
        x, y, k = v['dorsal']
        self.blade([(x+dx*k,y+dy) for dx,dy in
                    [(-27,8),(-15,1),(-13,-13),(-19,-35),(-17,-37),(-7,-33),
                     (7,-22),(21,-5),(34,6),(41,10)]], 'dorsal')
        if v['tail']:
            x,y = v['tail']
            k = np.interp(self.angle,[0,1,2,2.45],[1,.83,.58,.16])
            h = np.interp(self.angle,[0,1,2,2.45],[1,.95,.85,.42])
            self.blade([(x+dx*k,y+dy*h) for dx,dy in
                        [(8,-5),(-4,-14),(-20,-38),(-34,-51),(-40,-53),(-34,-42),
                         (-34,-38),(-31,-36),(-23,-17),(-20,-4),(-23,13),(-31,31),
                         (-38,41),(-37,43),(-26,38),(-10,23),(1,9),(12,4)]], 'tail')
            for base,dx,dy in [(75,-1,-1),(90,-1,1),(133,-1,1)]:
                root = x + k*(base-41)
                line = v['top'] if dy<0 else v['bottom']
                cy = curve(line, root)
                size = (.66 if base<100 else 1)*k
                self.blade([(root+a*dx*size,cy+b*dy*size) for a,b in
                            [(-12,-5),(0,6),(13,10),(12,3),(18,1),(7,-2),(3,-6)]])
        if self.face<.75:
            self.blade(v['far'],'far')
        else:
            self.blade(v['far'],'near')
            self.blade(v['near'],'near')

    def body(self):
        v = self.v
        xs = self.X[0]
        top, bottom, white = [curve(v[k],xs) for k in ('top','bottom','white')]
        mask = ((self.X>=v['top'][0][0]) & (self.X<=v['length']) &
                (self.Y>=top) & (self.Y<=bottom))
        yi, xi = np.where(mask)
        x, y = self.X[mask],self.Y[mask]
        u = (y-top[xi])/np.maximum(1,bottom[xi]-top[xi])
        # Light slips along the shoulder. A second, broken reflection catches
        # the keel above a white belly with a ragged countershading boundary.
        t = x/v['length']
        r = self.cloud[mask]
        grain = self.grain[mask]
        jag = 1.2*np.sin(x*.38)+.9*np.sin(x*.79)+.32*np.sin(x*1.86)+.54*r
        head = np.clip((x-v['eye'][0]+12)/20,0,1)
        if self.face>=.75:
            head = np.ones_like(head)
        margin = white[xi] + jag*(1-.76*head)
        transition = np.clip(.6+(y-margin)/1.15,0,1)
        tone = ramp(u, [(0,(39,57,69)),(.04,(75,98,115)),(.18,(117,142,154)),
                         (.29,(84,103,122)),(.44,(57,76,97)),(.61,(44,59,74)),(1,(17,28,36))])
        underside = ramp(u,[(0,(222,223,206)),(.55,(228,229,217)),(.68,(246,245,230)),
                            (.78,(226,225,214)),(.93,(165,177,181)),(1,(89,110,122))])
        diffuse = 10*np.cos(x*.024)+2*r + grain + 5*np.sin(x*.136+y*.16)
        ridge = .154+.024*np.sin(t*8)+.011*np.sin(t*22)+.004*r
        if self.face>=.75:
            ridge += .08*np.cos((t-.5)*3.2)
        spec = (44*gauss((u-ridge)/.05)+35*gauss((u-ridge)/.012))
        spec *= (.74+.12*np.sin(x*.31)+.22*r)
        # Gentle modeling around the jaw, an overhanging brow and the muzzle.
        ex, ey, size = v['eye']
        for xx in ([ex,102-ex] if self.i==3 else [ex]):
            diffuse -= 43*gauss((x-xx)/10)*gauss((y-ey)/6)
            diffuse += 28*gauss((x-xx)/13)*gauss((y-ey+7)/3)
        if self.face>=.75:
            diffuse -= 26*((t-.5)*2)**4
            # Curved frontal planes of the snout and the corners of the jaw.
            z = abs(x-v["lip"][0])
            brow = y-81.+.19*z
            diffuse += 23*gauss(brow/4)+17*gauss((y-89+.006*z*z)/1.6)
            diffuse -= 21*gauss((y-92+.006*z*z)/2.4)
            diffuse += 24*gauss((y-95+.005*z*z)/1.2)*gauss(z/21)
            diffuse += 17*gauss((y-82+.018*z*z)/4.6)*gauss(z/22)
            diffuse -= 56*gauss((z-39)/4)*gauss((y-105)/14)
            diffuse -= 34*gauss((z-33)/3)*gauss((y-109)/6)
            diffuse += 29*gauss((z-42)/3)*gauss((y-103)/12)
            diffuse -= 14*gauss((z-32)/7)*gauss((y-78)/10)
            diffuse -= 42*gauss((y-125+.007*z*z)/1.55)
            diffuse += 28*gauss((y-128+.008*z*z)/1.4)
            diffuse += 42*gauss((x-51)/22)*gauss((y-85)/9)
        else:
            diffuse += 31*gauss((x-ex-12)/15)*gauss((y-ey+2)/5)
            diffuse -= 22*gauss((x-ex+5)/23)*gauss((y-ey-14)/8)
            # The five slits sit in individually rounded folds of skin.
            gx,gy,gh,gap = v['gill'] or (-30,78,15,2)
            g = (y-gy)/gh
            for i in range(5):
                crease = gx+i*gap-1.2+11*(g-.39)**2
                d = x-crease
                taper = np.clip(1.18-3.2*(g-.5)**2,0,1)
                diffuse += (29*gauss((d+1.55)/1.15)-45*gauss((d-.55)/1.45))*taper
            ax,ay = v['near'][0]
            diffuse -= 69*gauss((x-ax+12)/17)*gauss((y-ay+1)/4)
            diffuse -= 40*gauss((x-ax+28)/14)*gauss((y-ay-9)/4)
            # Fine, broken reflections on moving muscles.
            line = u-.38-.01*np.sin(x*.08)-r*.004
            flank = np.clip((gx-x)/24,0,1)
            diffuse += flank*(12*gauss(line/.036)+13*gauss(line/.009)-10*gauss((line-.045)/.051))
            diffuse += 1.5*gauss(line/.12)*np.sin(3*x+20*u)
            diffuse -= 15*gauss((x-gx+32)/24)*gauss((u-.52)/.11)
            diffuse += 13*gauss((x-ex+10)/15)*gauss((y-ey-7)/3)
            diffuse -= 22*gauss((x-ex+17)/8)*gauss((y-ey-19)/8)
            diffuse += 26*gauss((x-ex-11)/11)*gauss((y-ey-.24*(x-ex))/2)
        lip = v['upper']
        chin = v['lower']
        behind = np.clip((x-lip[0][0]+10)/12,0,1)*np.clip((lip[-1][0]-x+3)/6,0,1)
        upper_y = curve(lip,x)
        lower_y = curve(chin,x)
        diffuse += behind*(20*gauss((y-upper_y+2)/1.5)-38*gauss((y-lower_y-2.5)/1.5))
        fold = x-lip[0][0]+1
        diffuse -= 42*gauss((fold-(y-upper_y)*.66)/3)*gauss((y-upper_y)/5)
        diffuse += 27*gauss((fold-(y-upper_y)*.66+4)/2)*gauss((y-upper_y)/7)
        rgb = tone + (diffuse+spec)[:,None]
        belly = underside + (diffuse*.58+7*gauss((y-margin-3)/1.3))[:,None]
        rgb += (belly-rgb)*transition[:,None]
        d = distance_transform_edt(mask)[mask]/S
        rgb *= (.49+.51*np.clip((d-.45)/.9,0,1))[:,None]
        rgb += (57*gauss((d-1.35)/.48)*(u<.4))[:,None]
        # The caudal keel and dorsal root taper into the body.
        ax,ay,k = v['dorsal']
        if v['tail']:
            tx,ty = v['tail']
            keel = gauss((y-ty+.03*(x-tx))/1.35)*gauss((x-tx-8)/18)
            warmth = np.array([105,133,146])
            rgb += (warmth-rgb)*keel[:,None]
        root = gauss((x-ax-5)/(18*k)) * gauss((y-top[xi])/2.3)
        rgb += (np.array([93,118,131])-rgb)*root[:,None]
        self.patch(mask, rgb)

    def head(self):
        v = self.v
        if v['gill']:
            x,y,height,gap = v['gill']
            for i in range(5):
                gx, gy = x+gap*i, y+(.42*(i-2)**2)
                h = height-(i-2)**2*.72
                path = [(gx+1,gy),(gx-1,gy+.26*h),(gx-1,gy+.52*h),(gx+1,gy+.8*h),(gx+3,gy+h)]
                self.line([(px-1.1,py) for px,py in path[1:-1]],(91,111,125),.65)
                self.line(path,(26,35,43),1.05)
                self.line(path[1:-1],(7,15,22),1.65)
                self.line([(px+1,py) for px,py in path[2:]],(64,54,55),.7)
        for sign in ([1,-1] if self.face>=.8125 else [1]):
            x,y,r = v['eye']
            if sign<0:
                x = min(v["length"]-5,2*v["lip"][0]-x)
            rx = r*(.84 if self.i==3 else 1)
            r *= .9
            self.oval(x,y,rx+1.6,r+1.4,(42,56,68))
            self.oval(x,y+.55,rx+.35,r+.6,(85,96,96))
            self.oval(x,y,rx,r,(6,10,15))
            self.oval(x,y-r*.35,rx*.8,r*.48,(36,53,65))
            self.oval(x,y+.4,rx*.76,r*.69,(4,6,8))
            self.oval(x+(.96 if not self.rev else -.96),y-1.45,.62,.46,(213,226,229))
            self.line([(x-rx-1,y-2),(x-rx*.55,y-r-.8),(x+.4,y-r-1),(x+rx,y-r+.55)],
                      (40,54,65),1.55)
            self.line([(x-rx-1,y-2.7),(x-rx*.6,y-r-1.6),(x,y-r-2.1),(x+rx,y-r-.9)],
                      (103,123,136),.65)
            self.oval(x-1.7,y-.92,.35,.28,(116,164,182))
            nx, ny = v['nose']
            if sign<0:
                nx=min(v["length"]-5,2*v["lip"][0]-nx)
            path=[(nx-3*sign,ny+.2),(nx-1.6*sign,ny-1.25),(nx,ny-1.15),(nx+2.9*sign,ny+.65)]
            self.line([(a,b+1) for a,b in path],(172,182,179),1.5)
            self.line([(a,b-.85) for a,b in path],(114,128,142),1.55)
            self.line(path,(28,38,45),1.6)
            self.oval(nx-1.2*sign,ny-.3,1.32,.95,(9,15,22))
            for _ in range(21):
                a,b = self.rng.uniform(-5,5),self.rng.uniform(-3,3)
                if abs(b)>1:
                    self.oval(nx+a,ny+b,.15,.15,(87,98,105))
        self.mouth()

    def mouth(self):
        high, low = self.v['upper'], self.v['lower']
        x0,x1 = high[0][0],high[-1][0]
        width = (x1-x0)
        top, bottom = [curve(edge,self.X[0]) for edge in (high,low)]
        mask = (self.X>=x0)&(self.X<=x1)&(self.Y>=top)&(self.Y<=bottom)
        if self.v is OPEN:
            mask &= self.X < 314-(self.Y-87)*.22
        yidx, xidx = np.where(mask)
        dy = (self.Y[mask]-top[xidx])/np.maximum(1,bottom[xidx]-top[xidx])
        rgb = ramp(dy,[(0,(116,79,78)),(.16,(51,30,34)),(.46,(14,10,17)),(.75,(42,22,28)),(1,(133,85,79))])
        self.patch(mask,rgb)
        self.line([(x,y-1.6) for x,y in high],(251,249,235),1.3)
        self.line(high,(87,64,62),1.3)
        self.line(low,(118,83,76),1.5)
        self.line([(x,y+1.25) for x,y in low],(224,222,209),1.1)
        for edge, sign in ((high,1),(low,-1)):
            left,right = edge[0][0],edge[-1][0]
            count = int(width/(4.1 if sign==1 else 3.55))
            step = (right-left-2)/count
            for i in range(count):
                cx = left+1+(i+.5)*step
                yy = curve(edge,cx)
                gap = curve(low,cx)-curve(high,cx)
                length = min(gap*(.41 if sign>0 else .26),4.8 if sign>0 else 3.25)
                if length<.8:
                    continue
                skew = (cx-left)/(right-left)-.5 + self.rng.uniform(-.48,.48)
                length *= self.rng.uniform(.72,1.12)
                shade = int(self.rng.integers(156,215)) if sign>0 else int(self.rng.integers(96,164))
                p=[self.pt(cx-.4*step,yy+.35*sign),self.pt(cx+.4*step,yy+.35*sign),
                   self.pt(cx-.8*skew,yy+sign*length)]
                ImageDraw.Draw(self.canvas).polygon(p,fill=(shade+17,shade+14,shade))
                ImageDraw.Draw(self.canvas).line([p[1],p[2]],fill=((248,238,212) if sign>0 else (217,205,184)),width=1)

    def paint(self):
        self.fins()
        self.body()
        if self.face<.75:
            self.blade(self.v['near'],'near')
        self.head()
        x,y = self.pt(*self.v['lip'])
        l,t,r,b = self.canvas.getbbox()
        trim = self.canvas.crop((l,t,r,b))
        if self.rev:
            trim = trim.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        u, v = (x-l+.5)/(r-l), (y-t+.5)/(b-t)
        return trim, [round(1-u if self.rev else u,6),round(v,6)]


def interpolate_path(first, second, amount, samples):
    # Correspond contours by distance along the outline. In particular the
    # back of the head comes into view as the caudal peduncle disappears.
    def sample(path):
        p = np.array(path)
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        return PchipInterpolator(s / s[-1], p)(np.linspace(0, 1, samples))
    return sample(first)*(1-amount) + sample(second)*amount


def turn(step):
    """Draw projected anatomy at the 1/16-heading resolution of the game."""
    view, phase = divmod(step, 16)
    brush = Brush(0, view, False)
    if phase == 0:
        return brush.paint()
    a,b = VIEWS[view:view+2]
    t = phase/16

    def between(first,second,u=t):
        return tuple((1-u)*np.array(first) + u*np.array(second))

    v = brush.v = dict(a)
    for key in ('lip','nose','eye','dorsal'):
        v[key] = between(a[key],b[key])
    for key in ('top','bottom','white','upper','lower'):
        v[key] = interpolate_path(a[key],b[key],t,30 if key in ('top','bottom','white') else 9)
    v['length'] = v['top'][-1,0]
    # Independently register both pectoral fins.
    v['near'] = interpolate_path(a['near'],b['near'],t,17)
    v['far'] = interpolate_path(a['far'],b['far'],t,17)
    if view<2:
        v['gill'] = between(a['gill'],b['gill'])
        v['tail'] = between(a['tail'],b['tail'])
    else:
        # The far eye emerges last. Fold the tail and gill slits behind
        # the head rather than stretching them over the second cheek.
        v['tail'] = (31-12*t,87) if phase<=6 else None
        v['gill'] = between(a['gill'],(22,78,17,2),min(t*1.55,1))
        if phase>=10:
            v['gill'] = None
        # A widening brow keeps the visible eye on the outside of the jaw.
        v['eye'] = between(a['eye'],(10,82,4.1),t+.035*np.sin(np.pi*t))
        brush.face = t
    brush.angle = step/16
    return brush.paint()


def bake_yaw(atlas, boxes, heads):
    # Pack 48 extra poses in a strip under the full resolution key drawings.
    # Each crop is pre-registered to the 448 x 224 renderer, preserving the
    # source upper lip. The other 48 angles use the opposite viewing direction.
    # Match scaleFor() in fish-art, including the full open-jaw cell.
    scale = float('inf')
    for cell, (dx, dy) in enumerate([(1,0), (.72,.025), (.36,.06), (0,.08), (1,.05)]):
        i = 7 if cell == 4 else cell
        w,h = boxes[i][2:]
        u,v = heads[i]
        tx,ty = 448*(.5+.32*dx), 224*(.62+dy)
        scale = min(scale, (tx-22)/(u*w), (448-tx-22)/((1-u)*w),
                    (ty-8)/(v*h), (224-ty-8)/((1-v)*h))
    for step in range(1,49):
        trim, lip = turn(step)
        w,h = [round(s*scale) for s in trim.size]
        small = trim.resize((w,h),Image.Resampling.NEAREST)
        # A one-pixel tip can be separated by nearest-neighbour sampling.
        rgba = np.array(small)
        parts, n = label(rgba[:,:,3], np.ones((3,3)))
        largest = 1+np.argmax(np.bincount(parts.ravel())[1:])
        rgba[parts!=largest] = 0
        tile = Image.fromarray(rgba)
        dx = np.interp(step,[0,16,32,48],[1,.72,.36,0])
        dy = np.interp(step,[0,16,32,48],[0,.025,.06,.08])
        x = round(448*(.5+.32*dx)-w*lip[0])
        y = round(224*(.62+dy)-h*lip[1])
        assert 46<=x and x+w<=402 and 34<=y and y+h<=220, (step,x,y,w,h)
        atlas.paste(tile, ((step-1)%8*356+x-46,872+(step-1)//8*186+y-34))


def generate():
    atlas = Image.new('RGBA',(4*356*S, 2*218*S + 6*186))
    boxes, heads = [], []
    for frame, view in enumerate((0,1,2,3,2,1,0,0)):
        tile, lip = Brush(frame, view, 4<=frame<=6).paint()
        w,h = tile.size
        assert w<356*S and h<218*S
        assert tile.getpixel((int(w*lip[0]),int(h*lip[1])))[3]==255
        assert label(np.array(tile)[:,:,3],np.ones((3,3)))[1]==1
        x = (frame%4)*356*S+(356*S-w)//2
        y = (frame//4)*218*S+(218*S-h)//2
        atlas.paste(tile,(x,y))
        boxes.append([x,y,w,h])
        heads.append(lip)
    path = Path(__file__).resolve().parents[1]/'assets'/'fish-hoojirozame-252-125.webp'
    bake_yaw(atlas, boxes, heads)
    atlas.save(path, lossless=True, method=4)
    print(json.dumps(dict(asset='assets/'+path.name,boxes=boxes,heads=heads,continuousBody=True,
                          yawStrip=dict(top=872,cols=8,w=356,h=186,x=46,y=34))))


if __name__ == '__main__':
    generate()
