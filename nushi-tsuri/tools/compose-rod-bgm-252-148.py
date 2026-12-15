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

    def write(self, finish=None):
        engine['PALETTES'][self.name] = self.palette
        audio = engine['render'](BANK, dict(id=self.name, battle=True), self.notes, self.duration)
        if finish:
            audio = finish(audio)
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


def chase():
    # E minor surf rock. The lead guitar skips from the treble strings down
    # to the bass, with a dotted-eighth echo and a tenor sax answering it.
    s = Score('shark', '背びれのチェイス', 150, 16, 20, {
        0:(27,119,58,47), 1:(66,97,72,25), 2:(28,97,39,13),
        3:(29,82,87,18), 4:(34,105,62,8), 5:(18,70,43,34),
        6:(27,65,95,44), 7:(60,82,53,24), 9:(0,102,64,17)})
    em = (40, (55,59,64,67))
    a = (33, (55,57,61,64))
    d = (38, (54,57,62,66))
    g = (31, (55,59,62,67))
    c = (36, (55,60,64,67))
    b7 = (35, (54,57,63,66))
    chords = [em, em, c, b7, em, a, c, b7, g, d, a, b7,
              em, em, c, b7, em, a, c, b7]
    hook = [
        [(76,2),(0,1),(71,1),(76,2),(79,2),(78,1),(76,1),(71,2),(67,2),(64,2)],
        [(59,2),(64,1),(66,1),(67,3),(71,1),(0,2),(76,2),(71,2),(67,2)],
        [(72,3),(76,1),(79,2),(76,2),(72,2),(67,1),(69,1),(72,2),(71,2)],
        [(69,2),(66,1),(63,1),(59,4),(0,2),(63,2),(66,2),(71,2)]]
    answer = [
        [(76,2),(76,1),(76,1),(79,2),(83,2),(81,2),(79,1),(78,1),(76,4)],
        [(73,3),(76,1),(79,2),(76,2),(73,2),(69,1),(67,1),(64,2),(67,2)],
        [(72,3),(76,1),(79,2),(83,2),(84,4),(83,2),(79,2)],
        [(78,2),(75,1),(71,1),(69,4),(0,2),(71,2),(75,2),(78,2)]]
    sax = [
        [(67,6),(71,2),(74,3),(71,1),(67,4)],
        [(66,3),(69,1),(74,6),(76,2),(74,2),(69,2)],
        [(73,4),(76,2),(79,4),(76,2),(73,2),(69,2)],
        [(71,6),(69,2),(66,4),(63,2),(59,2)]]
    race = [
        [(64,2),(67,2),(71,2),(76,2),(0,2),(79,1),(78,1),(76,2),(71,2)],
        [(69,2),(73,2),(76,2),(81,2),(0,2),(79,1),(76,1),(73,2),(69,2)],
        [(72,2),(76,2),(79,2),(84,2),(83,2),(79,2),(76,2),(72,2)],
        [(71,4),(69,2),(66,2),(63,2),(59,2),(54,2),(51,2)]]
    for b, line in enumerate(hook + answer + sax + hook + race):
        root, chord = chords[b]
        t = 16*b
        bridge = 8 <= b < 12
        if bridge or b >= 12:
            s.line(1, b, line, 107 if bridge else 88, 0 if bridge else -12, .95)
        if not bridge:
            s.line(0, b, line, 115, gate=.90)
            tick = t
            for pitch, length in line:
                if pitch and tick % 4 == 0:
                    s.add(6, tick+3, pitch, length*.71, 86)
                tick += length
        if b in (1,3,7,13,15):
            for off in (7,10,14):
                s.chord(7, t+off, chord[1:3], 1.35, 94)
        if bridge or b >= 16:
            s.chord(5, t, chord[:3], 11.8, 83)
            s.chord(5, t+12, chord[1:], 3.6, 89)
        # Cut the backing band on the final turnaround, leaving the lead exposed.
        until = 8 if b in (7,19) else 16
        for j, step in enumerate((0, 7, 12, 7, 0, 12, 7, 12)):
            off = 2*j
            if off >= until:
                break
            s.add(4, t+off, root+step, 1.73, 100 if j % 2 == 0 else 85)
            double = b in (0,4,12,16) and j in (1,3,6,7)
            s.add(2, t+off, root+12+step, .81 if double else 1.2, 97 if j % 2 == 0 else 81)
            if double:
                s.add(2, t+off+1, root+12+step, .68, 75)
            s.drum(t+off, 51 if bridge else 46 if j == 7 else 42, 85 if j % 2 else 67)
        for off in (0,6,10,12) if not bridge else (2,6,10,14):
            if off < until:
                s.chord(3, t+off, (root+12,root+19), 1.52, 91)
        for off in (0,3,6,8,11,14) if b % 2 == 0 else (0,2,7,10):
            if off < until:
                s.drum(t+off, 36, 104)
        for off in (4,12):
            if off < until:
                s.drum(t+off+.045, 38, 111)
        if b % 4 == 0:
            s.drum(t, 49, 90)
        if b % 4 == 3:
            for j, p in enumerate((38,38,50,48,45,43)):
                s.drum(t+10+j, p, 86+5*j)
    return s


def white_shark():
    # Five beats (3+2). The first three play under the approach heartbeats
    # on full effects. Beat four, 1.5 seconds in, is the first tutti hit.
    s = Score('white-shark', '白き牙の襲来', 120, 20, 16, {
        0:(60,93,52,26), 1:(48,110,75,39), 2:(42,106,39,23),
        3:(30,83,86,22), 4:(38,92,64,8), 5:(57,107,61,33),
        6:(44,83,40,42), 7:(47,114,55,29), 8:(29,76,35,17), 9:(0,108,64,16)})
    dm = (38, (50,53,57,62))
    bb = (34, (50,53,58,62))
    gm = (31, (50,55,58,62))
    a = (33, (49,52,55,61))
    eb = (39, (51,55,58,63))
    cm = (36, (51,55,60,63))
    chords = [dm, bb, gm, a, dm, cm, bb, a, gm, eb, bb, a, dm, bb, eb, a]
    jaws = [
        [(62,6),(0,2),(68,2),(69,2),(74,3),(69,1),(65,2),(62,2)],
        [(58,6),(65,2),(70,4),(77,4),(74,2),(70,2)],
        [(67,6),(62,2),(58,4),(55,3),(58,1),(62,2),(67,2)],
        [(69,6),(67,2),(64,4),(61,4),(57,2),(0,2)]]
    plunge = [
        [(74,6),(69,2),(65,2),(62,2),(74,3),(75,1),(74,2),(69,2)],
        [(72,4),(67,2),(63,2),(60,4),(72,3),(74,1),(72,2),(67,2)],
        [(70,6),(74,2),(77,4),(82,4),(81,2),(77,2)],
        [(76,4),(73,4),(69,4),(67,2),(64,2),(61,4)]]
    retreat = [
        [(67,8),(70,4),(74,6),(79,2)],
        [(82,8),(79,4),(75,4),(74,2),(70,2)],
        [(77,6),(74,2),(70,4),(65,6),(62,2)],
        [(64,4),(67,4),(73,4),(76,4),(79,2),(76,2)]]
    last = jaws[:2] + [
        [(75,4),(79,2),(82,2),(79,4),(75,3),(70,1),(67,2),(63,2)],
        [(64,6),(67,2),(73,4),(69,3),(64,1),(61,2),(57,2)]]
    for b, line in enumerate(jaws + plunge + retreat + last):
        root, chord = chords[b]
        t = 20*b
        thin = 8 <= b < 11
        if not thin:
            s.line(5, b, line, 109, -12, .84)
        if b >= 4:
            s.line(1, b, line, 116 if thin else 100, gate=.96)
        if b % 4 in (0,1) and not thin:
            s.line(0, b, line, 86, gate=.79)
        # Tremolo string pedal. Outward movement over a descending bass.
        s.chord(6, t, chord[1:], 11.8, 79 if not thin else 98)
        s.chord(6, t+12, [chord[1]+12, chord[2]+12], 7.8, 85)
        for i in range(10):
            off = 2*i
            p = (root+12, root+19, chord[1], chord[2], chord[3])[i % 5]
            s.add(2, t+off, p, 1.59, 101 if off in (0,6,12) else 81)
            if thin:
                continue
            s.drum(t+off, 51 if b >= 12 else 42, 57 if i % 2 else 77)
            if b in (5,7,11,13,14):
                s.add(2, t+off+1.62, root+12, .34, 80)
        # A gap before the second group makes the heavy downstroke stand out.
        accents = (0,12) if thin else (0,3,6,8,12,15,18)
        for off in accents:
            emphasis = off in (0,12)
            pitch = root if off not in (6,15) else root+7
            length = (8 if off == 0 else 6) if thin else 2.72 if emphasis else 1.38
            s.add(4, t+off, pitch, length, 112 if emphasis else 88)
            if not thin:
                s.chord(3, t+off, [pitch+12,pitch+19], length, 102 if emphasis else 88)
                s.add(8, t+off+.055, pitch+12, length, 95)
            s.drum(t+off, 36, 118 if emphasis else 94)
        for off in (4,16) if not thin else (16,):
            s.drum(t+off, 40, 114)
            s.drum(t+off+.12, 43, 86)
        s.add(7, t, root, 4.8, 101)
        s.add(7, t+12, root, 5.8, 121)
        if b % 4 == 0 or b == 15:
            s.drum(t+12, 57, 108)
            s.drum(t+12, 41, 119)
        if b % 4 == 3:
            for i, key in enumerate((48,47,45,43,41)):
                s.drum(t+14+i, key, 84+8*i)
    return s


def undertow(audio):
    # A short pitched dive behind each return of the main riff. The upper
    # partials carry the accent on small speakers even without the low D.
    sr = engine['SR']
    t = np.arange(sr) / sr
    cycles = 36.708*t + 7.4*(1-np.exp(-12*t))
    phase = 2*np.pi*cycles
    env = (1-np.exp(-160*t))*np.exp(-5*t)*np.cos(t*np.pi/2)**2
    strike = env*(np.sin(phase) + .67*np.sin(2*phase) + .44*np.sin(4*phase)
                  + .23*np.sin(6*phase) + .14*np.sin(12*phase))
    for at, level in [(1.5,.145),(11.5,.12),(31.5,.15)]:
        first = round(sr*at)
        audio[first:first+sr] += (level*strike)[:,None]
    return audio


if __name__ == '__main__':
    assert hashlib.sha256(BANK.read_bytes()).hexdigest() == (
        'c5378b62028c920cb11e4803327983fee2f2cdff5dc89c708e39da417e51c854')
    OUT.mkdir(parents=True, exist_ok=True)
    for score in (splash(), king(), abyss(), chase()):
        score.write()
    white_shark().write(undertow)
