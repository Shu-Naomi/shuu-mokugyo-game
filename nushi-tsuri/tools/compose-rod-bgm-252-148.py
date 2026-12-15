"""Original rod-duel scores. Run python3 -B tools/compose-rod-bgm-252-148.py.
Requires numpy, scipy, libfluidsynth, ffmpeg and the Debian timgm6mb-soundfont
bank for offline rendering. Only the finished loops are shipped to the game.
TimGM6mb.sf2 (GPL-2.0-only) by Tim Brechbill (2004) and David Bolton (2010).
See /usr/share/doc/timgm6mb-soundfont/copyright for sample provenance.
"""
from pathlib import Path
import hashlib
import runpy
import subprocess

import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'assets/audio/music-v252-148'
BANK = Path('/usr/share/sounds/sf2/TimGM6mb.sf2')
# Use the existing gapless renderer, including its sample-aligned release tails.
engine = runpy.run_path(str(HERE / 'arrange-soundtrack-v204.py'))


class Score:
    """Time in sixteenths. Palette entries are GM patch, gain, pan, reverb."""
    def __init__(self, name, title, bpm, meter, bars, palette):
        self.name = 'rod-' + name
        self.title = title
        self.unit = 15 / bpm
        self.meter = meter
        self.duration = self.unit * meter * bars
        self.notes = []
        self.palette = palette

    def add(self, channel, tick, pitch, length, velocity):
        assert 0 <= tick * self.unit < self.duration
        assert channel in self.palette and 0 < velocity < 128
        self.notes.append(dict(channel=channel, start=tick*self.unit, pitch=pitch,
                               duration=length*self.unit, velocity=velocity))

    def line(self, channel, bar, melody, velocity=103, shift=0, gate=.88):
        # (pitch, length) pairs; zero pitch is a written rest.
        tick = bar * self.meter
        for pitch, length in melody:
            if pitch:
                self.add(channel, tick, pitch+shift, length*gate,
                         velocity - (0 if tick % 4 == 0 else 5))
            tick += length
        assert tick == (bar+1)*self.meter, (self.name, bar, tick)

    def chord(self, channel, tick, pitches, length, velocity):
        for p in pitches:
            self.add(channel, tick, p, length, velocity)

    def drum(self, tick, pitch, velocity):
        self.add(9, tick, pitch, .85, velocity)

    def write(self):
        engine['PALETTES'][self.name] = self.palette
        audio = engine['render'](BANK, dict(id=self.name, battle=True), self.notes, self.duration)
        # Write to a seekable file so LAME includes its exact padding and delay.
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar',
                        str(engine['SR']), '-ac', '2', '-i', 'pipe:0', '-c:a', 'libmp3lame',
                        '-b:a', '160k', '-metadata', 'title='+self.title,
                        '-metadata', 'album=ぬし釣り犬小屋・竿さばき',
                        str(OUT / (self.name+'.mp3'))], input=audio.tobytes(), check=True)
        print(self.name, self.duration, len(self.notes), np.max(abs(audio)), flush=True)


# Root in the bass and right-hand voicings. The bass player supplies the fifth.
DM = (38, (53, 57, 60, 64))
BB = (34, (53, 57, 62, 65))
F = (41, (53, 57, 60, 67))
C = (36, (52, 55, 60, 62))
GM = (43, (53, 58, 62, 65))
AM = (33, (52, 57, 60, 64))
A7 = (33, (52, 55, 61, 64))


def splash():
    # A skipping pan melody. Flute takes the middle eight; the marimba
    # answers the held notes. Bass anticipates each new downbeat.
    s = Score('normal', '水しぶきステップ', 128, 16, 16, {
        0:(114,103,60,30), 1:(73,91,73,38), 2:(12,90,39,22),
        3:(26,89,86,16), 4:(33,103,63,9), 5:(4,78,49,27), 9:(0,93,65,14)})
    chords = [F, C, DM, BB, F, C, GM, A7, DM, AM, BB, C, F, DM, GM, C]
    call = [
        [(69,3),(72,1),(74,2),(0,1),(77,3),(76,2),(72,4)],
        [(67,2),(0,1),(69,1),(72,3),(67,1),(0,2),(64,2),(67,2),(69,2)],
        [(65,3),(69,1),(72,2),(0,1),(74,5),(72,2),(69,2)],
        [(70,6),(69,2),(65,4),(0,2),(67,2)],
        [(69,3),(72,1),(74,2),(0,1),(77,3),(81,2),(79,2),(77,2)],
        [(76,3),(72,1),(67,2),(0,1),(72,5),(74,2),(76,2)],
        [(77,4),(74,2),(70,4),(69,2),(67,4)],
        [(69,6),(0,2),(64,3),(67,1),(69,2),(73,2)],
        [(74,4),(77,3),(76,1),(74,4),(69,2),(65,2)],
        [(64,3),(69,1),(72,4),(76,4),(0,4)],
        [(74,4),(77,3),(79,1),(81,4),(77,2),(74,2)],
        [(79,6),(76,2),(72,4),(67,2),(0,2)],
        [(69,3),(72,1),(74,2),(0,1),(77,3),(76,2),(72,4)],
        [(81,3),(77,1),(74,2),(0,1),(72,3),(69,2),(65,4)],
        [(67,3),(70,1),(74,4),(77,4),(79,2),(81,2)],
        [(79,3),(76,1),(72,4),(0,2),(67,2),(64,2),(67,2)]]
    for b, (root, chord) in enumerate(chords):
        t = 16*b
        bridge = 8 <= b < 12
        s.line(1 if bridge else 0, b, call[b], 110 if bridge else 100)
        if b in (4, 5, 12, 13, 14):
            s.line(1, b, call[b], 74, gate=.73)
        for k, pitch in enumerate(chord):
            s.add(5, t+k*.06, pitch, 6.4, 76)
            for off in (2, 6, 10, 14) if not bridge else (2, 7, 10):
                s.add(3, t+off+k*.047, pitch, .98, 80 if off % 8 == 2 else 67)
        if b % 2 or bridge:
            for off, i in [(8,0),(10,1),(12,2),(13,3),(15,1)]:
                s.add(2, t+off, chord[i]+12, .84, 76 if off < 12 else 90)
        nextroot = chords[(b+1) % 16][0]
        for off, p, length in [(0,root,2.6),(3,root+12,.8),(6,root+7,1.65),
                               (8,root,1.65),(11,root+12,1.75),(14,nextroot-1,1.6)]:
            s.add(4, t+off, p, length, 95 if off % 8 == 0 else 83)
        for j in range(8):
            s.drum(t+2*j, 46 if j == 7 and b % 2 else 42, 56 if j % 2 else 73)
        for off in (0,6,8,11) if b % 2 else (0,7,10):
            s.drum(t+off, 36, 95)
        for off in (4,12):
            s.drum(t+off+.08, 37 if bridge else 38, 94)
        if b % 4 == 3:
            for off, key in [(10, 62),(13,63),(14,64),(15,45)]:
                s.drum(t+off, key, 83)
        if b % 8 == 0:
            s.drum(t, 49, 69)
    return s


def king():
    # 3+3+2 low string accents against a straight backbeat. Eight bars of
    # brass calls, a long-bow answer, then a harmonised last charge.
    s = Score('nushi', '水面を裂く王', 160, 16, 24, {
        0:(61,106,64,35), 1:(48,107,79,40), 2:(45,110,39,21),
        3:(60,88,48,28), 4:(34,100,64,8), 5:(30,72,88,22),
        6:(48,81,43,27), 7:(47,100,50,28), 9:(0,106,66,19)})
    chords = [DM, BB, C, A7, DM, GM, BB, A7,
              BB, C, AM, DM, GM, DM, BB, A7,
              DM, BB, F, C, GM, BB, C, A7]
    fanfare = [
        [(62,3),(62,1),(69,6),(65,2),(67,2),(69,2)],
        [(70,6),(74,2),(77,4),(74,2),(69,2)],
        [(67,3),(67,1),(72,6),(70,2),(67,2),(64,2)],
        [(69,6),(73,4),(0,2),(69,2),(67,2)],
        [(65,3),(69,1),(74,6),(77,2),(76,2),(74,2)],
        [(79,6),(77,2),(74,4),(70,2),(67,2)],
        [(65,3),(67,1),(70,4),(74,4),(77,4)],
        [(76,6),(73,4),(69,2),(0,2),(64,2)]]
    bridge = [
        [(65,8),(62,4),(65,2),(69,2)],
        [(67,6),(64,2),(60,4),(64,4)],
        [(69,8),(72,6),(76,2)],
        [(77,6),(76,2),(74,6),(69,2)],
        [(70,8),(74,4),(79,4)],
        [(77,6),(76,2),(74,4),(69,4)],
        [(70,4),(74,4),(77,4),(81,4)],
        [(79,6),(76,2),(73,4),(69,2),(67,2)]]
    climax = fanfare[:2] + [
        [(69,3),(72,1),(77,6),(79,2),(77,2),(76,2)],
        [(79,6),(76,2),(72,4),(67,2),(69,2)],
        [(70,3),(74,1),(79,4),(81,4),(82,4)],
        [(81,6),(77,2),(74,4),(70,4)],
        [(72,3),(76,1),(79,6),(77,2),(76,2),(72,2)],
        [(73,6),(69,2),(64,4),(61,2),(57,2)]]
    for b, (root, chord) in enumerate(chords):
        t = 16*b
        mid = 8 <= b < 16
        line = (fanfare + bridge + climax)[b]
        s.line(1 if mid else 0, b, line, 113 if mid else 100, gate=.96 if mid else .86)
        if not mid:
            s.line(1, b, line, 85 if b < 16 else 98, 12 if b % 8 < 2 else 0, .97)
        for off in (0, 6, 12) if mid else (0, 6, 10, 12):
            s.chord(5, t+off, (root+12, root+19), 2.7 if not mid else 1.6, 82)
        if mid or b >= 16:
            s.chord(6, t, chord[:3], 15.6, 84)
        if mid:
            for off in (0,6,12):
                s.chord(3, t+off, chord[1:3], 2.2, 86)
        for j in range(8):
            s.add(4, t+2*j, root+12 if j in (3,7) else root, 1.76, 97 if j in (0,3,6) else 83)
            for k in range(2 if not mid else 1):
                i = 2*j+k
                p = (root+12, root+19, chord[1], chord[2])[i % 4]
                s.add(2, t+i, p, .85, 102 if i % 8 in (0,3,6) else 78)
            s.drum(t+2*j, 51 if b >= 16 else 42, 71 if j % 2 else 85)
        for off in (0,6,8) if mid else (0,3,6,8,10,14):
            s.drum(t+off, 36, 102)
        for off in (4,12):
            s.drum(t+off, 38, 108)
        if b % 4 == 0:
            s.drum(t, 49, 92)
            s.add(7, t, root, 5, 105)
        if b % 4 == 3:
            for i, p in enumerate((50,48,47,45,43,41)):
                s.drum(t+10+i, p, 85+i*5)
            for off in (9,11,14,15):
                s.add(7, t+off, root+12, .92, 92+off)
    return s


def abyss():
    # 6/8. The semitone D/Eb is first struck as a bell over the low D,
    # then pulled down through the choir to the bass. Two bare beats before
    # the return let the timpani and reverb turn back into the first bar.
    s = Score('kurouzu', '黒渦・深淵の咆哮', 135, 12, 24, {
        0:(14,100,73,66), 1:(52,107,60,61), 2:(48,90,88,27),
        3:(57,102,54,35), 4:(38,87,64,14), 5:(19,78,49,41),
        6:(46,92,32,40), 7:(47,110,55,32), 8:(42,99,77,35), 9:(0,103,65,22)})
    eb = (39, (51,55,58,63))
    dm = (38, (50,53,57,62))
    bb = (34, (53,58,62,65))
    gm = (31, (50,55,58,62))
    a = (33, (52,55,61,64))
    chords = [dm, eb, dm, a, dm, eb, bb, a,
              gm, bb, eb, dm, gm, eb, a, a,
              dm, eb, dm, a, bb, eb, a, a]
    descent = [
        [(74,6),(75,3),(74,1),(69,2)],
        [(70,8),(67,4)],
        [(65,6),(62,4),(63,2)],
        [(61,6),(57,4),(0,2)],
        [(62,4),(69,2),(74,4),(75,2)],
        [(79,6),(75,2),(74,2),(70,2)],
        [(77,4),(74,2),(70,4),(65,2)],
        [(69,8),(67,2),(64,2)]]
    swell = [
        [(67,8),(70,4)], [(74,6),(77,6)],
        [(75,8),(70,2),(67,2)], [(69,6),(65,2),(62,4)],
        [(67,4),(70,2),(74,4),(79,2)], [(82,6),(79,2),(75,4)],
        [(76,4),(73,2),(69,6)], [(67,6),(64,2),(61,2),(57,2)]]
    for b, (root, chord) in enumerate(chords):
        t = b*12
        line = (descent+swell+descent)[b]
        mid = 8 <= b < 16
        if b < 8 or b >= 16:
            s.line(0, b, line, 95 if b < 8 else 79, gate=.83)
        if b >= 4:
            s.line(1, b, line, 113, gate=.99)
        if b < 4 or b >= 16:
            s.line(3, b, line, 102, -12, .93)
        if b >= 8:
            s.chord(5, t, chord[:3], 10.9, 91 if mid else 82)
        else:
            s.chord(1, t, chord[1:], 11.85, 93)
        # The upper figure spins around the pedal, out of phase with the drums.
        for i, j in enumerate((0,1,2,3,2,1,3,2,1,0,1,2)):
            if b == 23 and i >= 6:
                break
            s.add(6, t+i, chord[j]+12, .9, 76 if i % 3 else 99)
            if b >= 12:
                s.add(2, t+i, chord[j], .92, 87 if i % 3 else 102)
        bass = 38 if b in (1,5,17) else root
        for off, pitch, length in [(0,bass,4.8),(5,bass+12,.8),(6,bass,2.9),
                                   (9,root+7,1.8),(11,root+12,.78)]:
            if b == 23 and off >= 6:
                break
            s.add(4, t+off, pitch, length, 112 if off in (0,6) else 91)
            s.add(8, t+off, pitch+12, length, 91)
        if b in (0,4,8,12,16,20):
            s.drum(t, 57, 98)
        for off in (0, 6) if mid else (0, 5, 6, 9):
            s.drum(t+off, 36, 115 if off == 0 else 96)
        for off in (0,6,10) if b % 2 else (0,4,6):
            s.add(7, t+off, root if off == 0 else root+7, 1.95, 114 if not off else 98)
        for off in (0,2,4,6,8,10):
            s.drum(t+off, 51 if b >= 16 else 42, 76 if off in (0,6) else 49)
        s.drum(t+6, 40, 102)
        if b % 4 == 3:
            for i, p in enumerate((48,47,45,43,41)):
                s.drum(t+7+i, p, 84+8*i)
        elif not mid:
            s.drum(t+3, 41, 88)
    return s


if __name__ == '__main__':
    assert hashlib.sha256(BANK.read_bytes()).hexdigest() == (
        'c5378b62028c920cb11e4803327983fee2f2cdff5dc89c708e39da417e51c854')
    OUT.mkdir(parents=True, exist_ok=True)
    for score in (splash(), king(), abyss()):
        score.write()
