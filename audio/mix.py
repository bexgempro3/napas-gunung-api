#!/usr/bin/env python3
import json
import os
import sys
import numpy as np

sys.path.insert(0, os.path.abspath("scripts"))
from dsp import (
    SR,
    add,
    bp,
    brown,
    bus,
    compress,
    duck,
    env_ar,
    env_exp,
    fade,
    hp,
    limit,
    load_wav,
    lp,
    make_rng,
    modal,
    noise,
    norm,
    pink,
    room,
    samples,
    saturate,
    stereo_wide,
    sweep,
    swept_bp,
    save_wav,
)

ev_data = json.load(open("audio/events.json"))
DUR, EV = float(ev_data["dur"]), ev_data["ev"]
LEAD_IN = 0.35
rng = make_rng(17)

vo = bus(DUR)
fx = bus(DUR)

# 1. Narration voiceover stem
narr = compress(load_wav("audio/narration.wav", mono=True), threshold=0.26, ratio=3.0)
add(vo, narr, at_sec=LEAD_IN, gain=0.96, pan=0.0)


def try_cc0(path, pitch=1.0, hp_cut=80.0):
    if not os.path.exists(path):
        return None
    try:
        w = load_wav(path, mono=True, pitch=pitch)
        return fade(hp(w, hp_cut), 0.008, 0.03)
    except Exception:
        return None


mineral_idx = 0
terrace_idx = 0


def build_event_sound(e):
    global mineral_idx, terrace_idx
    et = e["type"]
    p = float(rng.uniform(0.92, 1.09))

    if et == "book_open":
        exc = lp(noise(0.06, rng), 1100) * env_exp(0.06, 0.012)
        thump = modal(exc, [(115 * p, 0.14, 0.8), (260 * p, 0.07, 0.45)])
        rustle = bp(pink(0.45, rng), 500, 3200) * env_ar(0.45, 0.04, 0.22) * 0.45
        cc0 = try_cc0("assets/sfx/paper_fold.wav", pitch=p)
        sig = norm(thump[: samples(0.45)] + rustle[: len(thump)])
        if cc0 is not None:
            m = min(len(sig), len(cc0))
            sig[:m] = 0.65 * sig[:m] + 0.45 * norm(cc0[:m])
        return fade(sig, 0.004, 0.04)

    if et == "fold_pop":
        exc = hp(noise(0.03, rng), 450) * env_exp(0.03, 0.004)
        body = modal(exc, [(195 * p, 0.09, 0.85), (490 * p, 0.045, 0.5), (980 * p, 0.025, 0.3)])
        cc0 = try_cc0("assets/sfx/paper_fold.wav", pitch=p * 1.1)
        sig = norm(body[: samples(0.28)])
        if cc0 is not None:
            seg_c = fade(norm(cc0[: samples(0.24)]), 0.003, 0.03)
            m = min(len(sig), len(seg_c))
            sig[:m] = 0.7 * sig[:m] + 0.4 * seg_c[:m]
        return fade(sig, 0.002, 0.025)

    if et == "callout_tick":
        exc = hp(noise(0.015, rng), 900) * env_exp(0.015, 0.002)
        tone = modal(exc, [(740 * p, 0.14, 0.75), (1480 * p, 0.06, 0.35)])
        return fade(norm(tone[: samples(0.32)]) * 0.65, 0.002, 0.03)

    if et == "seismic_pulse":
        n = samples(2.2)
        f = np.linspace(76, 38, n)
        sub = sweep(f) * env_ar(2.2, 0.22, 1.1)
        grit = bp(brown(2.2, rng), 45, 190) * env_ar(2.2, 0.2, 1.0) * 0.6
        cc0 = try_cc0("assets/sfx/rumble.wav", pitch=0.85, hp_cut=35.0)
        sig = norm(sub + grit)
        if cc0 is not None:
            m = min(len(sig), len(cc0))
            sig[:m] = 0.6 * sig[:m] + 0.5 * norm(cc0[:m])
        return fade(sig, 0.04, 0.25)

    if et == "cutaway_slide":
        n = samples(1.05)
        whoosh = swept_bp(pink(1.05, rng), np.linspace(260, 740, n)) * env_ar(1.05, 0.08, 0.35)
        thud = sweep(np.linspace(130, 58, samples(0.35))) * env_exp(0.35, 0.09)
        sig = np.zeros(n)
        sig += whoosh * 0.75
        sig[: len(thud)] += thud * 0.65
        return fade(norm(sig), 0.01, 0.08)

    if et == "plate_scrape":
        grind = bp(brown(2.1, rng), 55, 220) * env_ar(2.1, 0.3, 0.85)
        cc0 = try_cc0("assets/sfx/rumble.wav", pitch=0.92, hp_cut=40.0)
        sig = norm(grind)
        if cc0 is not None:
            m = min(len(sig), len(cc0))
            sig[:m] = 0.55 * sig[:m] + 0.55 * norm(cc0[:m])
        return fade(sig * 0.78, 0.06, 0.22)

    if et == "water_drag":
        n = samples(1.1)
        flow = swept_bp(pink(1.1, rng), np.linspace(480, 220, n)) * env_ar(1.1, 0.14, 0.45)
        return fade(norm(flow) * 0.68, 0.02, 0.1)

    if et == "droplet_release":
        n = samples(0.24)
        plop = sweep(np.linspace(380 * p, 940 * p, n)) * env_exp(0.24, 0.055)
        shimmer = modal(plop[: samples(0.08)], [(1120 * p, 0.18, 0.4)])
        sig = np.zeros(samples(0.36))
        sig[:n] += plop
        sig[: min(len(sig), len(shimmer))] += shimmer[: min(len(sig), len(shimmer))] * 0.4
        return fade(norm(sig) * 0.75, 0.002, 0.04)

    if et == "flux_ignite":
        n = samples(1.75)
        swell = swept_bp(pink(1.75, rng), np.linspace(190, 1180, n)) * env_ar(1.75, 0.25, 0.85)
        core = sweep(np.linspace(62, 110, n)) * env_ar(1.75, 0.3, 0.8) * 0.65
        return fade(norm(swell + core) * 0.88, 0.03, 0.18)

    if et == "magma_bubble":
        n = samples(0.36)
        bloop = sweep(np.linspace(115 * p, 275 * p, n)) * env_exp(0.36, 0.095)
        cc0 = try_cc0("assets/sfx/bubbles.wav", pitch=p * 0.78)
        sig = norm(bloop)
        if cc0 is not None:
            m = min(len(sig), len(cc0))
            sig[:m] = 0.65 * sig[:m] + 0.45 * norm(cc0[:m])
        return fade(sig * 0.78, 0.005, 0.05)

    if et == "chamber_fill":
        n = samples(1.9)
        deep = lp(brown(1.9, rng), 210) * env_ar(1.9, 0.45, 0.8)
        sub = sweep(np.linspace(48, 68, n)) * env_ar(1.9, 0.4, 0.8)
        return fade(norm(deep + sub) * 0.8, 0.08, 0.25)

    if et == "pressure_rise":
        n = samples(3.2)
        hiss = swept_bp(pink(3.2, rng), np.linspace(230, 1280, n)) * env_ar(3.2, 0.9, 0.45)
        sub = sweep(np.linspace(55, 92, n)) * env_ar(3.2, 1.0, 0.5) * 0.55
        return fade(norm(hiss + sub) * 0.72, 0.12, 0.2)

    if et == "bubble_expand":
        n = samples(0.28)
        pop = sweep(np.linspace(165 * p, 440 * p, n)) * env_exp(0.28, 0.075)
        fizz = hp(noise(0.18, rng), 2600) * env_exp(0.18, 0.04) * 0.35
        sig = pop.copy()
        sig[: len(fizz)] += fizz
        return fade(norm(sig) * 0.82, 0.002, 0.04)

    if et == "dome_swell":
        # Ends strictly before the 0.76s silence beat (79.61..80.37)
        dur_s = min(1.8, max(0.6, 79.52 - float(e["t"])))
        n = samples(dur_s)
        creak = bp(brown(dur_s, rng), 50, 175) * env_ar(dur_s, 0.35, 0.35)
        sub = sweep(np.linspace(52, 74, n)) * env_ar(dur_s, 0.3, 0.35) * 0.7
        return fade(norm(creak + sub) * 0.75, 0.04, 0.12)

    if et == "crater_crack":
        exc = hp(noise(0.14, rng), 500) * env_exp(0.14, 0.015)
        snap = modal(exc, [(340, 0.09, 0.9), (920, 0.045, 0.55)])
        return fade(norm(snap[: samples(0.25)]) * 0.9, 0.001, 0.03)

    if et == "eruption_boom":
        n = samples(3.0)
        sub = sweep(np.linspace(112, 26, n)) * env_exp(3.0, 0.72)
        roar = lp(brown(3.0, rng), 620) * env_exp(3.0, 0.95) * 0.85
        blast = hp(noise(0.45, rng), 320) * env_exp(0.45, 0.07) * 0.7
        sig = sub.copy()
        sig += roar
        sig[: len(blast)] += blast
        sig = saturate(norm(sig), 1.8)
        cc0 = try_cc0("assets/sfx/explosion.wav", pitch=0.92, hp_cut=30.0)
        if cc0 is not None:
            m = min(len(sig), len(cc0))
            sig[:m] = 0.58 * sig[:m] + 0.52 * norm(cc0[:m])
        return fade(norm(sig), 0.002, 0.35)

    if et == "ash_whoosh":
        n = samples(2.6)
        w = swept_bp(pink(2.6, rng), np.linspace(960, 170, n)) * env_ar(2.6, 0.14, 1.3)
        return fade(norm(w) * 0.82, 0.02, 0.3)

    if et == "ember_crackle":
        sig = np.zeros(samples(0.8))
        for k in range(5):
            at = rng.uniform(0.0, 0.55)
            sp = hp(noise(0.05, rng), 1900) * env_exp(0.05, 0.009)
            s_idx = samples(at)
            e_idx = min(len(sig), s_idx + len(sp))
            sig[s_idx:e_idx] += sp[: e_idx - s_idx] * rng.uniform(0.5, 1.0)
        return fade(norm(sig) * 0.65, 0.005, 0.08)

    if et == "ash_settle":
        dust = lp(pink(1.8, rng), 520) * env_ar(1.8, 0.25, 0.85)
        return fade(norm(dust) * 0.62, 0.04, 0.25)

    if et == "mineral_chime":
        notes = [523.25, 659.25, 783.99]
        f0 = notes[mineral_idx % len(notes)]
        mineral_idx += 1
        exc = hp(noise(0.015, rng), 800) * env_exp(0.015, 0.002)
        bell = modal(exc, [(f0, 0.28, 0.85), (f0 * 2.0, 0.12, 0.3)])
        return fade(norm(bell[: samples(0.65)]) * 0.62, 0.002, 0.1)

    if et == "rain_start":
        n = samples(5.2)
        syn = bp(pink(5.2, rng), 900, 4400) * env_ar(5.2, 0.65, 1.3)
        cc0 = try_cc0("assets/sfx/rain.wav", pitch=1.0, hp_cut=160.0)
        sig = norm(syn)
        if cc0 is not None:
            m = min(len(sig), len(cc0))
            sig[:m] = 0.4 * sig[:m] + 0.7 * norm(cc0[:m])
        return fade(sig * 0.58, 0.2, 0.7)

    if et == "terrace_pop":
        base_f = 185.0 * (1.07 ** terrace_idx)
        terrace_idx += 1
        exc = hp(noise(0.025, rng), 400) * env_exp(0.025, 0.004)
        card = modal(exc, [(base_f, 0.11, 0.85), (base_f * 2.4, 0.05, 0.45)])
        return fade(norm(card[: samples(0.28)]) * 0.78, 0.002, 0.03)

    if et == "valley_birds":
        cc0 = try_cc0("assets/sfx/birds.wav", pitch=1.0, hp_cut=450.0)
        if cc0 is not None:
            seg_b = fade(norm(cc0[: samples(9.5)]), 0.6, 1.5)
            return seg_b * 0.42
        # Delicate synthesized morning chirp fallback
        sig = np.zeros(samples(3.5))
        for at in [0.1, 0.65, 1.45, 2.25]:
            c = sweep(np.linspace(2600, 3400, samples(0.11))) * env_ar(0.11, 0.02, 0.05)
            i0 = samples(at)
            sig[i0 : i0 + len(c)] += c * 0.35
        return fade(sig, 0.05, 0.2)

    if et == "cycle_pulse":
        n = samples(2.2)
        warm = sweep(np.linspace(110, 146.8, n)) * env_ar(2.2, 0.4, 1.0)
        return fade(norm(warm) * 0.48, 0.08, 0.3)

    if et == "outro_chime":
        exc = hp(noise(0.02, rng), 600) * env_exp(0.02, 0.003)
        chord = (
            modal(exc, [(261.63, 0.9, 0.6), (392.0, 0.8, 0.5), (523.25, 0.75, 0.45)])
        )
        return fade(norm(chord[: samples(2.6)]) * 0.58, 0.005, 0.6)

    return None


matched = 0
for e in EV:
    sig = build_event_sound(e)
    if sig is not None:
        matched += 1
        add(
            fx,
            sig,
            at_sec=e["t"],
            gain=float(e.get("v", 1.0)) * 0.56,
            pan=float(e.get("pan", 0.0)),
        )

fx = room(fx, size=0.38, mix=0.20, damp=0.58)


def build_living_ambience(dur):
    n = samples(dur)
    t_ax = np.arange(n, dtype=np.float64) / SR
    room_air = lp(pink(dur, rng), 420.0) * 0.35
    sub_drone = lp(brown(dur, rng), 155.0) * 0.65
    valley_air = bp(pink(dur, rng), 180.0, 1800.0) * 0.32

    # Smooth region envelopes
    w_intro = np.clip(1.0 - (t_ax - 13.0) / 2.5, 0.0, 1.0)
    w_sub = np.clip((t_ax - 12.5) / 2.5, 0.0, 1.0) * np.clip(1.0 - (t_ax - 83.0) / 4.0, 0.0, 1.0)
    w_valley = np.clip((t_ax - 96.0) / 4.0, 0.0, 1.0)

    # Deliberate dramatic drop during 79.61..80.37s stillness before eruption
    silence_dip = 1.0 - 0.92 * (
        np.clip((t_ax - 79.45) / 0.16, 0.0, 1.0)
        * np.clip(1.0 - (t_ax - 80.32) / 0.06, 0.0, 1.0)
    )

    mono = (room_air * w_intro + sub_drone * w_sub + valley_air * w_valley) * silence_dip
    wind_cc0 = try_cc0("assets/sfx/wind_room.wav", pitch=0.95, hp_cut=90.0)
    if wind_cc0 is not None and len(wind_cc0) > SR:
        # Tile smoothly across duration
        tiled = np.resize(wind_cc0, n)
        mono = 0.72 * mono + 0.28 * norm(tiled) * silence_dip * 0.55

    return fade(stereo_wide(mono, delay_ms=14.0), 0.15, 0.8)


amb_bed = build_living_ambience(DUR)
amb = duck(amb_bed * 0.24, vo, amount=0.50, threshold=0.02, hold=0.22, smooth=0.18)

mix = limit(vo + fx + amb, ceiling=0.94)
save_wav("audio/mix.wav", mix, SR)

db = lambda b: 20.0 * np.log10(np.sqrt(np.mean(b**2)) + 1e-9)
print(
    f"events {matched}/{len(EV)} | vo {db(vo):.1f}dB | fx {db(fx):.1f}dB | amb {db(amb):.1f}dB"
)
