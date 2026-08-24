#!/usr/bin/env python3
"""
Pixel Art Generator for Echoes of Bloom - Princess Dissolution & Revival Spirit Spritesheet.
Generates an 8-frame 256x32 spritesheet (each frame 32x32 px):
  - Frame 0: Princess entangled by dark purple thorny tendrils / vines, wincing.
  - Frame 1: Princess constricted by tightening thorny vines, purple corruption aura spreading.
  - Frame 2: Body decomposing / disintegrating into upward drifting toxic purple and obsidian ash pixels.
  - Frame 3: Swirling vortex of dark ash and toxic purple embers, central celestial soul spark igniting.
  - Frame 4: Physical form fully dissolved into dissipating ash, radiant soul core expanding.
  - Frame 5: Celestial golden/cyan glowing Spirit Orb condensing with radiant sparkling rays.
  - Frame 6: Brilliant pulsating Spirit Orb with celestial aura rings and orbiting sparkle motes.
  - Frame 7: Pure glowing floating Spirit Orb with celestial trail and stardust.
"""

import os
import numpy as np
from PIL import Image

def hex_to_rgba(hex_str, alpha=255):
    hex_str = hex_str.lstrip('#')
    r = int(hex_str[0:2], 16)
    g = int(hex_str[2:4], 16)
    b = int(hex_str[4:6], 16)
    return (r, g, b, alpha)

def create_dissolve_spritesheet(output_path="public/games/echoes-of-bloom/characters/princess_dissolve.png"):
    # Load base princess idle sprite
    base_idle_path = "public/games/echoes-of-bloom/characters/princess_idle.png"
    idle_img = Image.open(base_idle_path).convert("RGBA")
    base_arr = np.array(idle_img)[:, :32, :] # Frame 0 of idle

    # Color Palette definitions
    C_VINE_DEEP   = hex_to_rgba("#1e053a") # Deepest abyss purple
    C_VINE_DARK   = hex_to_rgba("#3b0764") # Dark violet vine
    C_VINE_MID    = hex_to_rgba("#581c87") # Medium purple vine
    C_VINE_LIGHT  = hex_to_rgba("#7e22ce") # Vivid purple vine
    C_THORN       = hex_to_rgba("#a855f7") # Bright thorny spur
    C_THORN_TIP   = hex_to_rgba("#e9d5ff") # Sharp glistening tip
    C_TOXIC_HOT   = hex_to_rgba("#e879f9") # Hot magenta spore
    C_TOXIC_GLOW  = hex_to_rgba("#c084fc") # Lavender toxic glow

    C_ASH_BLACK   = hex_to_rgba("#09090b") # Obsidian ash particle
    C_ASH_CHARCOAL= hex_to_rgba("#18181b") # Charcoal cinder
    C_ASH_DARK    = hex_to_rgba("#27272a") # Dark ash grey
    C_ASH_PURPLE  = hex_to_rgba("#4c1d95") # Smoldering purple ash

    C_WHITE       = hex_to_rgba("#ffffff") # Pure celestial white
    C_CYAN_GLINT  = hex_to_rgba("#e0f2fe") # Sky 100
    C_CYAN_LIGHT  = hex_to_rgba("#bae6fd") # Sky 200
    C_CYAN_MID    = hex_to_rgba("#38bdf8") # Sky 400
    C_CYAN_RICH   = hex_to_rgba("#0284c7") # Sky 600
    C_CYAN_DEEP   = hex_to_rgba("#0369a1") # Sky 700

    C_GOLD_GLINT  = hex_to_rgba("#fef9c3") # Yellow 100
    C_GOLD_LIGHT  = hex_to_rgba("#fef08a") # Yellow 200
    C_GOLD_MID    = hex_to_rgba("#facc15") # Yellow 400
    C_GOLD_WARM   = hex_to_rgba("#eab308") # Yellow 500
    C_GOLD_AMBER  = hex_to_rgba("#ca8a04") # Amber 600

    # Princess specific replacement colors for wincing face
    C_SKIN        = hex_to_rgba("#ffe4ca")
    C_EYE_SHUT    = hex_to_rgba("#7c2d12") # Closed wincing eye line

    frames = []

    # =========================================================================
    # FRAME 0: Princess entangled by dark purple thorny tendrils, wincing
    # =========================================================================
    f0 = base_arr.copy()

    # Modify eyes to wincing/closed in pain (>.< style closed eyelids)
    # Natural eyes at y=10..12, x=12..14 and x=17..19
    # Replace open eyes with wincing eyelids
    f0[10, 12:15] = C_SKIN; f0[10, 17:20] = C_SKIN
    f0[11, 12] = C_EYE_SHUT; f0[11, 13] = C_EYE_SHUT; f0[11, 14] = C_SKIN
    f0[11, 17] = C_SKIN; f0[11, 18] = C_EYE_SHUT; f0[11, 19] = C_EYE_SHUT
    f0[12, 13] = C_EYE_SHUT; f0[12, 18] = C_EYE_SHUT

    # Add thorny tendrils wrapping ankles, feet, and lower dress
    vines_f0 = [
        # Base roots on ground
        (28, 10, C_VINE_DEEP), (28, 11, C_VINE_DARK), (28, 12, C_VINE_MID),
        (28, 20, C_VINE_MID), (28, 21, C_VINE_DARK), (28, 22, C_VINE_DEEP),
        (27, 9, C_VINE_DARK), (27, 10, C_VINE_MID), (27, 11, C_VINE_LIGHT),
        (27, 21, C_VINE_LIGHT), (27, 22, C_VINE_MID), (27, 23, C_VINE_DARK),
        # Thorns sticking out laterally
        (27, 8, C_THORN), (27, 7, C_THORN_TIP),
        (27, 24, C_THORN), (27, 25, C_THORN_TIP),
        # Winding across shoes and lower dress hem
        (26, 10, C_VINE_DARK), (26, 11, C_VINE_MID), (26, 12, C_VINE_LIGHT), (26, 13, C_VINE_MID),
        (26, 18, C_VINE_MID), (26, 19, C_VINE_LIGHT), (26, 20, C_VINE_MID), (26, 21, C_VINE_DARK),
        (25, 9, C_THORN_TIP), (25, 10, C_THORN), (25, 11, C_VINE_MID), (25, 12, C_VINE_LIGHT),
        (25, 13, C_VINE_DARK), (25, 18, C_VINE_DARK), (25, 19, C_VINE_LIGHT), (25, 20, C_VINE_MID),
        (25, 21, C_THORN), (25, 22, C_THORN_TIP),
        # Vines spiraling up skirt
        (24, 12, C_VINE_DARK), (24, 13, C_VINE_MID), (24, 14, C_VINE_LIGHT),
        (24, 17, C_VINE_LIGHT), (24, 18, C_VINE_MID), (24, 19, C_VINE_DARK),
        (23, 11, C_THORN), (23, 12, C_VINE_DARK), (23, 14, C_VINE_MID), (23, 15, C_VINE_LIGHT),
        (23, 16, C_VINE_LIGHT), (23, 17, C_VINE_MID), (23, 19, C_VINE_DARK), (23, 20, C_THORN),
        (22, 13, C_VINE_DARK), (22, 14, C_VINE_MID), (22, 17, C_VINE_MID), (22, 18, C_VINE_DARK),
        (21, 14, C_VINE_DARK), (21, 15, C_VINE_MID), (21, 16, C_VINE_LIGHT), (21, 17, C_VINE_DARK),
        # Rising toxic spores
        (29, 9, C_TOXIC_GLOW), (29, 23, C_TOXIC_GLOW),
        (23, 8, C_TOXIC_HOT), (24, 24, C_TOXIC_HOT),
    ]
    for y, x, col in vines_f0:
        if 0 <= y < 32 and 0 <= x < 32:
            f0[y, x] = col
    frames.append(f0)

    # =========================================================================
    # FRAME 1: Tightening thorny vines, corruption spreading to torso/chest
    # =========================================================================
    f1 = base_arr.copy()

    # Wincing tighter + slight vertical tremor
    f1[10, 12:15] = C_SKIN; f1[10, 17:20] = C_SKIN
    f1[11, 11:15] = C_EYE_SHUT; f1[11, 17:21] = C_EYE_SHUT
    f1[12, 12:14] = C_EYE_SHUT; f1[12, 18:20] = C_EYE_SHUT

    # Heavy thorny vine constriction wrapping all the way to shoulders
    vines_f1 = [
        # Ground anchors
        (28, 9, C_VINE_DEEP), (28, 10, C_VINE_DARK), (28, 11, C_VINE_MID), (28, 12, C_VINE_LIGHT),
        (28, 20, C_VINE_LIGHT), (28, 21, C_VINE_MID), (28, 22, C_VINE_DARK), (28, 23, C_VINE_DEEP),
        (27, 8, C_THORN_TIP), (27, 9, C_THORN), (27, 10, C_VINE_MID), (27, 11, C_VINE_LIGHT),
        (27, 21, C_VINE_LIGHT), (27, 22, C_VINE_MID), (27, 23, C_THORN), (27, 24, C_THORN_TIP),
        # Skirt fully wrapped in barbed briars
        (26, 9, C_VINE_DARK), (26, 10, C_VINE_MID), (26, 11, C_VINE_LIGHT), (26, 12, C_VINE_MID), (26, 13, C_VINE_DARK),
        (26, 18, C_VINE_DARK), (26, 19, C_VINE_MID), (26, 20, C_VINE_LIGHT), (26, 21, C_VINE_MID), (26, 22, C_VINE_DARK),
        (25, 8, C_THORN_TIP), (25, 9, C_THORN), (25, 10, C_VINE_MID), (25, 11, C_VINE_LIGHT), (25, 12, C_VINE_MID),
        (25, 13, C_VINE_DARK), (25, 14, C_VINE_MID), (25, 15, C_VINE_LIGHT), (25, 16, C_VINE_LIGHT), (25, 17, C_VINE_MID),
        (25, 18, C_VINE_DARK), (25, 19, C_VINE_MID), (25, 20, C_VINE_LIGHT), (25, 21, C_THORN), (25, 22, C_THORN_TIP),
        (24, 9, C_THORN), (24, 10, C_VINE_DARK), (24, 11, C_VINE_MID), (24, 12, C_VINE_LIGHT), (24, 13, C_VINE_MID),
        (24, 14, C_VINE_DARK), (24, 17, C_VINE_DARK), (24, 18, C_VINE_MID), (24, 19, C_VINE_LIGHT), (24, 20, C_VINE_MID),
        (24, 21, C_VINE_DARK), (24, 22, C_THORN),
        (23, 10, C_THORN), (23, 11, C_VINE_DARK), (23, 12, C_VINE_MID), (23, 13, C_VINE_LIGHT), (23, 14, C_VINE_MID),
        (23, 15, C_VINE_DARK), (23, 16, C_VINE_DARK), (23, 17, C_VINE_MID), (23, 18, C_VINE_LIGHT), (23, 19, C_VINE_MID),
        (23, 20, C_VINE_DARK), (23, 21, C_THORN),
        (22, 11, C_THORN), (22, 12, C_VINE_DARK), (22, 13, C_VINE_MID), (22, 14, C_VINE_LIGHT), (22, 15, C_VINE_MID),
        (22, 16, C_VINE_MID), (22, 17, C_VINE_LIGHT), (22, 18, C_VINE_MID), (22, 19, C_VINE_DARK), (22, 20, C_THORN),
        # Torso and Chest Constriction
        (21, 10, C_THORN_TIP), (21, 11, C_THORN), (21, 12, C_VINE_DARK), (21, 13, C_VINE_MID), (21, 14, C_VINE_LIGHT),
        (21, 15, C_VINE_MID), (21, 16, C_VINE_MID), (21, 17, C_VINE_LIGHT), (21, 18, C_VINE_MID), (21, 19, C_VINE_DARK),
        (21, 20, C_THORN), (21, 21, C_THORN_TIP),
        (20, 10, C_THORN), (20, 11, C_VINE_DARK), (20, 12, C_VINE_MID), (20, 13, C_VINE_LIGHT), (20, 14, C_VINE_DARK),
        (20, 17, C_VINE_DARK), (20, 18, C_VINE_LIGHT), (20, 19, C_VINE_MID), (20, 20, C_VINE_DARK), (20, 21, C_THORN),
        (19, 11, C_VINE_DARK), (19, 12, C_VINE_MID), (19, 13, C_VINE_LIGHT), (19, 14, C_VINE_DARK),
        (19, 17, C_VINE_DARK), (19, 18, C_VINE_LIGHT), (19, 19, C_VINE_MID), (19, 20, C_VINE_DARK),
        (18, 9, C_THORN_TIP), (18, 10, C_THORN), (18, 11, C_VINE_DARK), (18, 12, C_VINE_MID), (18, 13, C_VINE_LIGHT),
        (18, 14, C_VINE_MID), (18, 15, C_VINE_DARK), (18, 16, C_VINE_DARK), (18, 17, C_VINE_MID), (18, 18, C_VINE_LIGHT),
        (18, 19, C_VINE_MID), (18, 20, C_VINE_DARK), (18, 21, C_THORN), (18, 22, C_THORN_TIP),
        (17, 10, C_THORN), (17, 11, C_VINE_DARK), (17, 12, C_VINE_MID), (17, 13, C_VINE_LIGHT), (17, 14, C_VINE_DARK),
        (17, 17, C_VINE_DARK), (17, 18, C_VINE_LIGHT), (17, 19, C_VINE_MID), (17, 20, C_VINE_DARK), (17, 21, C_THORN),
        # Shoulders & neck creeping tendrils
        (16, 12, C_VINE_DARK), (16, 13, C_VINE_MID), (16, 14, C_VINE_LIGHT), (16, 15, C_VINE_DARK),
        (16, 16, C_VINE_DARK), (16, 17, C_VINE_LIGHT), (16, 18, C_VINE_MID), (16, 19, C_VINE_DARK),
        (15, 13, C_VINE_DARK), (15, 14, C_VINE_LIGHT), (15, 15, C_VINE_MID), (15, 16, C_VINE_MID),
        (15, 17, C_VINE_LIGHT), (15, 18, C_VINE_DARK),
        # Toxic smoke rising around
        (14, 8, C_TOXIC_GLOW), (13, 24, C_TOXIC_GLOW), (10, 7, C_TOXIC_HOT), (9, 25, C_TOXIC_HOT),
        (6, 9, C_TOXIC_GLOW), (5, 23, C_TOXIC_GLOW), (3, 11, C_TOXIC_HOT), (2, 20, C_TOXIC_HOT)
    ]
    for y, x, col in vines_f1:
        if 0 <= y < 32 and 0 <= x < 32:
            f1[y, x] = col
    frames.append(f1)

    # =========================================================================
    # FRAME 2: Disintegrating Stage 1 - Lower body & edges decomposing into rising ash
    # =========================================================================
    f2 = np.zeros((32, 32, 4), dtype=np.uint8)

    # Preserve decaying upper body with pixel corruption
    for y in range(4, 20):
        for x in range(8, 25):
            r, g, b, a = base_arr[y, x]
            if a > 0:
                # Deterministic pattern of pixel decay
                if (x + y * 2) % 5 == 0:
                    f2[y, x] = C_ASH_BLACK
                elif (x * 3 + y) % 7 == 0:
                    f2[y, x] = C_TOXIC_HOT
                elif (x + y) % 4 == 0:
                    f2[y, x] = C_VINE_LIGHT
                elif (x ^ y) % 6 == 0:
                    f2[y, x] = C_ASH_CHARCOAL
                else:
                    f2[y, x] = (r, g, b, a)

    # Decaying lower body dissolving into upward floating ash & obsidian embers
    lower_dissolve = [
        # Crumbling legs / feet
        (28, 11, C_ASH_BLACK), (28, 12, C_ASH_PURPLE), (28, 20, C_ASH_BLACK), (28, 21, C_ASH_PURPLE),
        (27, 10, C_ASH_CHARCOAL), (27, 12, C_TOXIC_GLOW), (27, 21, C_ASH_CHARCOAL), (27, 22, C_TOXIC_GLOW),
        (26, 11, C_ASH_BLACK), (26, 13, C_TOXIC_HOT), (26, 19, C_ASH_BLACK), (26, 21, C_TOXIC_HOT),
        (25, 9, C_ASH_DARK), (25, 11, C_ASH_BLACK), (25, 13, C_TOXIC_GLOW), (25, 15, C_ASH_PURPLE),
        (25, 17, C_ASH_PURPLE), (25, 19, C_TOXIC_GLOW), (25, 21, C_ASH_BLACK), (25, 23, C_ASH_DARK),
        (24, 10, C_TOXIC_GLOW), (24, 12, C_ASH_BLACK), (24, 14, C_ASH_CHARCOAL), (24, 17, C_TOXIC_HOT),
        (24, 19, C_ASH_BLACK), (24, 21, C_TOXIC_GLOW),
        (23, 11, C_ASH_BLACK), (23, 13, C_TOXIC_GLOW), (23, 15, C_ASH_PURPLE), (23, 17, C_ASH_PURPLE),
        (23, 19, C_TOXIC_GLOW), (23, 21, C_ASH_BLACK),
        (22, 10, C_ASH_CHARCOAL), (22, 12, C_TOXIC_HOT), (22, 14, C_ASH_BLACK), (22, 17, C_ASH_BLACK),
        (22, 19, C_TOXIC_HOT), (22, 21, C_ASH_CHARCOAL),
        (21, 11, C_TOXIC_GLOW), (21, 13, C_ASH_BLACK), (21, 15, C_ASH_PURPLE), (21, 17, C_ASH_PURPLE),
        (21, 19, C_ASH_BLACK), (21, 21, C_TOXIC_GLOW),
        (20, 9, C_ASH_DARK), (20, 12, C_TOXIC_GLOW), (20, 15, C_ASH_BLACK), (20, 17, C_ASH_BLACK),
        (20, 20, C_TOXIC_GLOW), (20, 23, C_ASH_DARK)
    ]
    for y, x, col in lower_dissolve:
        if 0 <= y < 32 and 0 <= x < 32:
            f2[y, x] = col

    # Upward drifting ash & toxic sparks
    ash_sparks_f2 = [
        (17, 7, C_TOXIC_HOT), (16, 25, C_TOXIC_HOT),
        (15, 6, C_ASH_CHARCOAL), (15, 26, C_ASH_CHARCOAL),
        (13, 8, C_TOXIC_GLOW), (12, 23, C_TOXIC_GLOW),
        (10, 7, C_ASH_BLACK), (10, 25, C_ASH_BLACK),
        (8, 9, C_TOXIC_HOT), (8, 23, C_TOXIC_HOT),
        (5, 11, C_TOXIC_GLOW), (4, 21, C_TOXIC_GLOW),
        (2, 14, C_ASH_CHARCOAL), (1, 17, C_ASH_CHARCOAL),
    ]
    for y, x, col in ash_sparks_f2:
        if 0 <= y < 32 and 0 <= x < 32:
            f2[y, x] = col
    frames.append(f2)

    # =========================================================================
    # FRAME 3: Disintegrating Stage 2 - Swirling vortex of ash & embers, soul spark ignites
    # =========================================================================
    f3 = np.zeros((32, 32, 4), dtype=np.uint8)

    # Dissolving head & upper torso fragments
    remnants_f3 = [
        # Crown / hair dissolving into embers
        (5, 14, C_ASH_BLACK), (5, 15, C_GOLD_AMBER), (5, 17, C_ASH_CHARCOAL),
        (6, 12, C_TOXIC_GLOW), (6, 14, C_ASH_BLACK), (6, 18, C_ASH_CHARCOAL), (6, 20, C_TOXIC_GLOW),
        (7, 11, C_ASH_CHARCOAL), (7, 13, C_TOXIC_HOT), (7, 19, C_TOXIC_HOT), (7, 21, C_ASH_CHARCOAL),
        (8, 10, C_ASH_BLACK), (8, 12, C_ASH_DARK), (8, 20, C_ASH_DARK), (8, 22, C_ASH_BLACK),
        (9, 11, C_TOXIC_GLOW), (9, 13, C_ASH_CHARCOAL), (9, 19, C_ASH_CHARCOAL), (9, 21, C_TOXIC_GLOW),
        (10, 10, C_ASH_BLACK), (10, 12, C_TOXIC_HOT), (10, 20, C_TOXIC_HOT), (10, 22, C_ASH_BLACK),
        (11, 11, C_ASH_DARK), (11, 21, C_ASH_DARK),
        (12, 12, C_TOXIC_GLOW), (12, 20, C_TOXIC_GLOW),
        (13, 11, C_ASH_BLACK), (13, 13, C_TOXIC_HOT), (13, 19, C_TOXIC_HOT), (13, 21, C_ASH_BLACK),
        # Central chest vortex with igniting celestial spark!
        (14, 13, C_TOXIC_GLOW), (14, 15, C_CYAN_LIGHT), (14, 16, C_GOLD_LIGHT), (14, 18, C_TOXIC_GLOW),
        (15, 12, C_ASH_BLACK), (15, 14, C_CYAN_MID), (15, 15, C_WHITE), (15, 16, C_WHITE), (15, 17, C_GOLD_MID), (15, 19, C_ASH_BLACK),
        (16, 12, C_TOXIC_HOT), (16, 14, C_CYAN_MID), (16, 15, C_WHITE), (16, 16, C_WHITE), (16, 17, C_GOLD_MID), (16, 19, C_TOXIC_HOT),
        (17, 13, C_TOXIC_GLOW), (17, 15, C_CYAN_LIGHT), (17, 16, C_GOLD_LIGHT), (17, 18, C_TOXIC_GLOW),
        # Swirling lower body ash streams
        (18, 11, C_ASH_DARK), (18, 14, C_TOXIC_GLOW), (18, 17, C_TOXIC_GLOW), (18, 20, C_ASH_DARK),
        (19, 10, C_ASH_BLACK), (19, 13, C_ASH_CHARCOAL), (19, 18, C_ASH_CHARCOAL), (19, 21, C_ASH_BLACK),
        (20, 11, C_TOXIC_HOT), (20, 15, C_ASH_BLACK), (20, 16, C_ASH_BLACK), (20, 20, C_TOXIC_HOT),
        (21, 12, C_ASH_DARK), (21, 19, C_ASH_DARK),
        (22, 10, C_ASH_BLACK), (22, 14, C_TOXIC_GLOW), (22, 17, C_TOXIC_GLOW), (22, 21, C_ASH_BLACK),
        (23, 11, C_TOXIC_HOT), (23, 20, C_TOXIC_HOT),
        (24, 12, C_ASH_DARK), (24, 19, C_ASH_DARK),
        (25, 13, C_ASH_BLACK), (25, 18, C_ASH_BLACK),
        (26, 14, C_TOXIC_GLOW), (26, 17, C_TOXIC_GLOW),
        (27, 15, C_ASH_CHARCOAL), (27, 16, C_ASH_CHARCOAL),
        # Upward swirling vortex particles
        (4, 13, C_ASH_BLACK), (4, 18, C_TOXIC_HOT),
        (3, 11, C_TOXIC_GLOW), (3, 20, C_ASH_DARK),
        (2, 9, C_ASH_DARK), (2, 15, C_TOXIC_HOT), (2, 22, C_TOXIC_GLOW),
        (1, 12, C_TOXIC_GLOW), (1, 19, C_ASH_BLACK),
        (0, 16, C_ASH_CHARCOAL)
    ]
    for y, x, col in remnants_f3:
        if 0 <= y < 32 and 0 <= x < 32:
            f3[y, x] = col
    frames.append(f3)

    # =========================================================================
    # FRAME 4: Disintegrating Stage 3 - Dissipating dark embers, soul core expanding
    # =========================================================================
    f4 = np.zeros((32, 32, 4), dtype=np.uint8)

    # Expanding celestial soul nucleus (x=14..17, y=14..17)
    soul_f4 = [
        # Outer celestial glow ring
        (12, 15, C_CYAN_LIGHT), (12, 16, C_GOLD_LIGHT),
        (13, 14, C_CYAN_MID), (13, 15, C_CYAN_LIGHT), (13, 16, C_GOLD_LIGHT), (13, 17, C_GOLD_MID),
        (14, 13, C_CYAN_MID), (14, 14, C_CYAN_LIGHT), (14, 15, C_WHITE), (14, 16, C_WHITE), (14, 17, C_GOLD_LIGHT), (14, 18, C_GOLD_MID),
        (15, 12, C_CYAN_LIGHT), (15, 13, C_CYAN_MID), (15, 14, C_WHITE), (15, 15, C_WHITE), (15, 16, C_WHITE), (15, 17, C_WHITE), (15, 18, C_GOLD_MID), (15, 19, C_GOLD_LIGHT),
        (16, 12, C_CYAN_LIGHT), (16, 13, C_CYAN_MID), (16, 14, C_WHITE), (16, 15, C_WHITE), (16, 16, C_WHITE), (16, 17, C_WHITE), (16, 18, C_GOLD_MID), (16, 19, C_GOLD_LIGHT),
        (17, 13, C_CYAN_MID), (17, 14, C_CYAN_LIGHT), (17, 15, C_WHITE), (17, 16, C_WHITE), (17, 17, C_GOLD_LIGHT), (17, 18, C_GOLD_MID),
        (18, 14, C_CYAN_MID), (18, 15, C_CYAN_LIGHT), (18, 16, C_GOLD_LIGHT), (18, 17, C_GOLD_MID),
        (19, 15, C_CYAN_LIGHT), (19, 16, C_GOLD_LIGHT),
        # 4-point energy beams starting to shoot
        (10, 15, C_CYAN_MID), (10, 16, C_GOLD_MID),
        (21, 15, C_CYAN_MID), (21, 16, C_GOLD_MID),
        (15, 10, C_CYAN_MID), (16, 10, C_CYAN_MID),
        (15, 21, C_GOLD_MID), (16, 21, C_GOLD_MID),
        # Dissipating distant ash specks (fading into the ether)
        (4, 9, C_ASH_DARK), (3, 21, C_ASH_DARK), (5, 25, C_TOXIC_GLOW),
        (8, 6, C_ASH_BLACK), (7, 26, C_TOXIC_HOT),
        (10, 4, C_TOXIC_GLOW), (11, 28, C_ASH_DARK),
        (19, 5, C_ASH_DARK), (21, 27, C_TOXIC_GLOW),
        (24, 7, C_ASH_BLACK), (25, 25, C_ASH_DARK),
        (27, 10, C_TOXIC_HOT), (28, 22, C_ASH_DARK),
        (29, 13, C_ASH_BLACK), (29, 18, C_ASH_BLACK),
        (1, 14, C_ASH_DARK), (2, 17, C_TOXIC_GLOW)
    ]
    for y, x, col in soul_f4:
        if 0 <= y < 32 and 0 <= x < 32:
            f4[y, x] = col
    frames.append(f4)

    # =========================================================================
    # FRAME 5: Celestial Golden/Cyan glowing Spirit Orb with radiant sparkling rays
    # =========================================================================
    f5 = np.zeros((32, 32, 4), dtype=np.uint8)

    # 8-point sparkling diamond ray starburst + glowing orb body
    soul_f5 = [
        # Vertical beam
        (4, 15, C_CYAN_LIGHT), (4, 16, C_GOLD_LIGHT),
        (5, 15, C_CYAN_MID), (5, 16, C_GOLD_MID),
        (6, 15, C_CYAN_LIGHT), (6, 16, C_GOLD_LIGHT),
        (7, 15, C_CYAN_MID), (7, 16, C_GOLD_MID),
        (8, 15, C_CYAN_LIGHT), (8, 16, C_GOLD_LIGHT),
        (9, 15, C_CYAN_GLINT), (9, 16, C_GOLD_GLINT),
        (10, 15, C_WHITE), (10, 16, C_WHITE),
        (11, 15, C_WHITE), (11, 16, C_WHITE),
        # Horizontal beam
        (15, 4, C_CYAN_LIGHT), (16, 4, C_CYAN_MID),
        (15, 5, C_CYAN_MID), (16, 5, C_CYAN_LIGHT),
        (15, 6, C_CYAN_LIGHT), (16, 6, C_CYAN_MID),
        (15, 7, C_CYAN_MID), (16, 7, C_CYAN_LIGHT),
        (15, 8, C_CYAN_LIGHT), (16, 8, C_CYAN_MID),
        (15, 9, C_CYAN_GLINT), (16, 9, C_CYAN_GLINT),
        (15, 10, C_WHITE), (16, 10, C_WHITE),
        (15, 11, C_WHITE), (16, 11, C_WHITE),
        # Right horizontal beam
        (15, 20, C_WHITE), (16, 20, C_WHITE),
        (15, 21, C_WHITE), (16, 21, C_WHITE),
        (15, 22, C_GOLD_GLINT), (16, 22, C_GOLD_GLINT),
        (15, 23, C_GOLD_LIGHT), (16, 23, C_GOLD_MID),
        (15, 24, C_GOLD_MID), (16, 24, C_GOLD_LIGHT),
        (15, 25, C_GOLD_LIGHT), (16, 25, C_GOLD_MID),
        (15, 26, C_GOLD_MID), (16, 26, C_GOLD_LIGHT),
        (15, 27, C_GOLD_LIGHT), (16, 27, C_GOLD_MID),
        # Downward vertical beam
        (20, 15, C_WHITE), (20, 16, C_WHITE),
        (21, 15, C_WHITE), (21, 16, C_WHITE),
        (22, 15, C_CYAN_GLINT), (22, 16, C_GOLD_GLINT),
        (23, 15, C_CYAN_LIGHT), (23, 16, C_GOLD_LIGHT),
        (24, 15, C_CYAN_MID), (24, 16, C_GOLD_MID),
        (25, 15, C_CYAN_LIGHT), (25, 16, C_GOLD_LIGHT),
        (26, 15, C_CYAN_MID), (26, 16, C_GOLD_MID),
        (27, 15, C_CYAN_LIGHT), (27, 16, C_GOLD_LIGHT),

        # 4 Diagonal rays (NW, NE, SW, SE)
        (8, 8, C_CYAN_LIGHT), (9, 9, C_CYAN_MID), (10, 10, C_CYAN_GLINT), (11, 11, C_WHITE),
        (8, 23, C_GOLD_LIGHT), (9, 22, C_GOLD_MID), (10, 21, C_GOLD_GLINT), (11, 20, C_WHITE),
        (23, 8, C_CYAN_LIGHT), (22, 9, C_CYAN_MID), (21, 10, C_CYAN_GLINT), (20, 11, C_WHITE),
        (23, 23, C_GOLD_LIGHT), (22, 22, C_GOLD_MID), (21, 21, C_GOLD_GLINT), (20, 20, C_WHITE),

        # Central Brilliant Orb Body (8x8 solid core)
        (12, 14, C_CYAN_LIGHT), (12, 15, C_CYAN_GLINT), (12, 16, C_GOLD_GLINT), (12, 17, C_GOLD_LIGHT),
        (13, 13, C_CYAN_LIGHT), (13, 14, C_CYAN_GLINT), (13, 15, C_WHITE), (13, 16, C_WHITE), (13, 17, C_GOLD_GLINT), (13, 18, C_GOLD_LIGHT),
        (14, 12, C_CYAN_LIGHT), (14, 13, C_CYAN_GLINT), (14, 14, C_WHITE), (14, 15, C_WHITE), (14, 16, C_WHITE), (14, 17, C_WHITE), (14, 18, C_GOLD_GLINT), (14, 19, C_GOLD_LIGHT),
        (15, 12, C_CYAN_GLINT), (15, 13, C_WHITE), (15, 14, C_WHITE), (15, 15, C_WHITE), (15, 16, C_WHITE), (15, 17, C_WHITE), (15, 18, C_WHITE), (15, 19, C_GOLD_GLINT),
        (16, 12, C_CYAN_GLINT), (16, 13, C_WHITE), (16, 14, C_WHITE), (16, 15, C_WHITE), (16, 16, C_WHITE), (16, 17, C_WHITE), (16, 18, C_WHITE), (16, 19, C_GOLD_GLINT),
        (17, 12, C_CYAN_LIGHT), (17, 13, C_CYAN_GLINT), (17, 14, C_WHITE), (17, 15, C_WHITE), (17, 16, C_WHITE), (17, 17, C_WHITE), (17, 18, C_GOLD_GLINT), (17, 19, C_GOLD_LIGHT),
        (18, 13, C_CYAN_LIGHT), (18, 14, C_CYAN_GLINT), (18, 15, C_WHITE), (18, 16, C_WHITE), (18, 17, C_GOLD_GLINT), (18, 18, C_GOLD_LIGHT),
        (19, 14, C_CYAN_LIGHT), (19, 15, C_CYAN_GLINT), (19, 16, C_GOLD_GLINT), (19, 17, C_GOLD_LIGHT),

        # Ambient floating sparkles
        (3, 5, C_GOLD_LIGHT), (3, 26, C_CYAN_LIGHT),
        (28, 5, C_CYAN_LIGHT), (28, 26, C_GOLD_LIGHT)
    ]
    for y, x, col in soul_f5:
        if 0 <= y < 32 and 0 <= x < 32:
            f5[y, x] = col
    frames.append(f5)

    # =========================================================================
    # FRAME 6: Brilliant pulsating Spirit Orb with celestial aura rings & orbiting sparkles
    # =========================================================================
    f6 = np.zeros((32, 32, 4), dtype=np.uint8)

    # Concentric multi-layer aura rings + full solid glowing disc + orbiting sparks
    soul_f6 = [
        # Outer Pulsing Aura Ring (Radius ~11 px)
        (5, 14, C_CYAN_MID), (5, 15, C_CYAN_LIGHT), (5, 16, C_GOLD_LIGHT), (5, 17, C_GOLD_MID),
        (6, 11, C_CYAN_MID), (6, 12, C_CYAN_LIGHT), (6, 19, C_GOLD_LIGHT), (6, 20, C_GOLD_MID),
        (7, 9, C_CYAN_RICH), (7, 10, C_CYAN_MID), (7, 21, C_GOLD_MID), (7, 22, C_GOLD_WARM),
        (8, 8, C_CYAN_RICH), (8, 23, C_GOLD_WARM),
        (9, 7, C_CYAN_MID), (9, 24, C_GOLD_MID),
        (10, 6, C_CYAN_MID), (10, 25, C_GOLD_MID),
        (11, 5, C_CYAN_MID), (11, 26, C_GOLD_MID),
        (12, 5, C_CYAN_LIGHT), (12, 26, C_GOLD_LIGHT),
        (13, 5, C_CYAN_LIGHT), (13, 26, C_GOLD_LIGHT),
        (14, 5, C_CYAN_GLINT), (14, 26, C_GOLD_GLINT),
        (15, 5, C_WHITE), (15, 26, C_WHITE),
        (16, 5, C_WHITE), (16, 26, C_WHITE),
        (17, 5, C_CYAN_GLINT), (17, 26, C_GOLD_GLINT),
        (18, 5, C_CYAN_LIGHT), (18, 26, C_GOLD_LIGHT),
        (19, 5, C_CYAN_LIGHT), (19, 26, C_GOLD_LIGHT),
        (20, 6, C_CYAN_MID), (20, 25, C_GOLD_MID),
        (21, 7, C_CYAN_MID), (21, 24, C_GOLD_MID),
        (22, 8, C_CYAN_RICH), (22, 23, C_GOLD_WARM),
        (23, 9, C_CYAN_RICH), (23, 10, C_CYAN_MID), (23, 21, C_GOLD_MID), (23, 22, C_GOLD_WARM),
        (24, 11, C_CYAN_MID), (24, 12, C_CYAN_LIGHT), (24, 19, C_GOLD_LIGHT), (24, 20, C_GOLD_MID),
        (25, 14, C_CYAN_MID), (25, 15, C_CYAN_LIGHT), (25, 16, C_GOLD_LIGHT), (25, 17, C_GOLD_MID),

        # Intermediate Radiant Mantle (Radius ~7-8 px)
        (9, 13, C_CYAN_MID), (9, 14, C_CYAN_LIGHT), (9, 15, C_CYAN_GLINT), (9, 16, C_GOLD_GLINT), (9, 17, C_GOLD_LIGHT), (9, 18, C_GOLD_MID),
        (10, 11, C_CYAN_MID), (10, 12, C_CYAN_LIGHT), (10, 19, C_GOLD_LIGHT), (10, 20, C_GOLD_MID),
        (11, 9, C_CYAN_MID), (11, 10, C_CYAN_LIGHT), (11, 21, C_GOLD_LIGHT), (11, 22, C_GOLD_MID),
        (12, 8, C_CYAN_LIGHT), (12, 23, C_GOLD_LIGHT),
        (13, 8, C_CYAN_LIGHT), (13, 23, C_GOLD_LIGHT),
        (14, 7, C_CYAN_GLINT), (14, 8, C_WHITE), (14, 23, C_WHITE), (14, 24, C_GOLD_GLINT),
        (15, 7, C_CYAN_GLINT), (15, 8, C_WHITE), (15, 23, C_WHITE), (15, 24, C_GOLD_GLINT),
        (16, 7, C_CYAN_GLINT), (16, 8, C_WHITE), (16, 23, C_WHITE), (16, 24, C_GOLD_GLINT),
        (17, 7, C_CYAN_GLINT), (17, 8, C_WHITE), (17, 23, C_WHITE), (17, 24, C_GOLD_GLINT),
        (18, 8, C_CYAN_LIGHT), (18, 23, C_GOLD_LIGHT),
        (19, 8, C_CYAN_LIGHT), (19, 23, C_GOLD_LIGHT),
        (20, 9, C_CYAN_MID), (20, 10, C_CYAN_LIGHT), (20, 21, C_GOLD_LIGHT), (20, 22, C_GOLD_MID),
        (21, 11, C_CYAN_MID), (21, 12, C_CYAN_LIGHT), (21, 19, C_GOLD_LIGHT), (21, 20, C_GOLD_MID),
        (22, 13, C_CYAN_MID), (22, 14, C_CYAN_LIGHT), (22, 15, C_CYAN_GLINT), (22, 16, C_GOLD_GLINT), (22, 17, C_GOLD_LIGHT), (22, 18, C_GOLD_MID),

        # High Intensity Inner Orb Core (10x10 solid celestial sun)
        (11, 13, C_CYAN_LIGHT), (11, 14, C_CYAN_GLINT), (11, 15, C_WHITE), (11, 16, C_WHITE), (11, 17, C_GOLD_GLINT), (11, 18, C_GOLD_LIGHT),
        (12, 11, C_CYAN_LIGHT), (12, 12, C_CYAN_GLINT), (12, 13, C_WHITE), (12, 14, C_WHITE), (12, 15, C_WHITE), (12, 16, C_WHITE), (12, 17, C_WHITE), (12, 18, C_WHITE), (12, 19, C_GOLD_GLINT), (12, 20, C_GOLD_LIGHT),
        (13, 10, C_CYAN_LIGHT), (13, 11, C_CYAN_GLINT), (13, 12, C_WHITE), (13, 13, C_WHITE), (13, 14, C_WHITE), (13, 15, C_WHITE), (13, 16, C_WHITE), (13, 17, C_WHITE), (13, 18, C_WHITE), (13, 19, C_WHITE), (13, 20, C_GOLD_GLINT), (13, 21, C_GOLD_LIGHT),
        (14, 10, C_CYAN_GLINT), (14, 11, C_WHITE), (14, 12, C_WHITE), (14, 13, C_WHITE), (14, 14, C_WHITE), (14, 15, C_WHITE), (14, 16, C_WHITE), (14, 17, C_WHITE), (14, 18, C_WHITE), (14, 19, C_WHITE), (14, 20, C_WHITE), (14, 21, C_GOLD_GLINT),
        (15, 9, C_CYAN_GLINT), (15, 10, C_WHITE), (15, 11, C_WHITE), (15, 12, C_WHITE), (15, 13, C_WHITE), (15, 14, C_WHITE), (15, 15, C_WHITE), (15, 16, C_WHITE), (15, 17, C_WHITE), (15, 18, C_WHITE), (15, 19, C_WHITE), (15, 20, C_WHITE), (15, 21, C_WHITE), (15, 22, C_GOLD_GLINT),
        (16, 9, C_CYAN_GLINT), (16, 10, C_WHITE), (16, 11, C_WHITE), (16, 12, C_WHITE), (16, 13, C_WHITE), (16, 14, C_WHITE), (16, 15, C_WHITE), (16, 16, C_WHITE), (16, 17, C_WHITE), (16, 18, C_WHITE), (16, 19, C_WHITE), (16, 20, C_WHITE), (16, 21, C_WHITE), (16, 22, C_GOLD_GLINT),
        (17, 10, C_CYAN_GLINT), (17, 11, C_WHITE), (17, 12, C_WHITE), (17, 13, C_WHITE), (17, 14, C_WHITE), (17, 15, C_WHITE), (17, 16, C_WHITE), (17, 17, C_WHITE), (17, 18, C_WHITE), (17, 19, C_WHITE), (17, 20, C_WHITE), (17, 21, C_GOLD_GLINT),
        (18, 10, C_CYAN_LIGHT), (18, 11, C_CYAN_GLINT), (18, 12, C_WHITE), (18, 13, C_WHITE), (18, 14, C_WHITE), (18, 15, C_WHITE), (18, 16, C_WHITE), (18, 17, C_WHITE), (18, 18, C_WHITE), (18, 19, C_WHITE), (18, 20, C_GOLD_GLINT), (18, 21, C_GOLD_LIGHT),
        (19, 11, C_CYAN_LIGHT), (19, 12, C_CYAN_GLINT), (19, 13, C_WHITE), (19, 14, C_WHITE), (19, 15, C_WHITE), (19, 16, C_WHITE), (19, 17, C_WHITE), (19, 18, C_WHITE), (19, 19, C_GOLD_GLINT), (19, 20, C_GOLD_LIGHT),
        (20, 13, C_CYAN_LIGHT), (20, 14, C_CYAN_GLINT), (20, 15, C_WHITE), (20, 16, C_WHITE), (20, 17, C_GOLD_GLINT), (20, 18, C_GOLD_LIGHT),

        # Orbiting Celestial Star Motes
        (2, 15, C_CYAN_LIGHT), (2, 16, C_GOLD_LIGHT),
        (29, 15, C_GOLD_LIGHT), (29, 16, C_CYAN_LIGHT),
        (15, 2, C_CYAN_LIGHT), (16, 2, C_CYAN_LIGHT),
        (15, 29, C_GOLD_LIGHT), (16, 29, C_GOLD_LIGHT),
        (4, 4, C_CYAN_LIGHT), (4, 27, C_GOLD_LIGHT),
        (27, 4, C_CYAN_LIGHT), (27, 27, C_GOLD_LIGHT)
    ]
    for y, x, col in soul_f6:
        if 0 <= y < 32 and 0 <= x < 32:
            f6[y, x] = col
    frames.append(f6)

    # =========================================================================
    # FRAME 7: Pure glowing floating Spirit Orb with celestial trail
    # =========================================================================
    f7 = np.zeros((32, 32, 4), dtype=np.uint8)

    # Elevated floating position (center at y=13, x=15.5) + cascading ethereal stardust trail below
    soul_f7 = [
        # Corona / Outer Halo
        (5, 14, C_CYAN_MID), (5, 15, C_CYAN_LIGHT), (5, 16, C_GOLD_LIGHT), (5, 17, C_GOLD_MID),
        (6, 12, C_CYAN_RICH), (6, 13, C_CYAN_MID), (6, 18, C_GOLD_MID), (6, 19, C_GOLD_WARM),
        (7, 10, C_CYAN_RICH), (7, 11, C_CYAN_MID), (7, 20, C_GOLD_MID), (7, 21, C_GOLD_WARM),
        (8, 9, C_CYAN_MID), (8, 22, C_GOLD_MID),
        (9, 8, C_CYAN_MID), (9, 23, C_GOLD_MID),
        (10, 8, C_CYAN_LIGHT), (10, 23, C_GOLD_LIGHT),
        (11, 7, C_CYAN_GLINT), (11, 24, C_GOLD_GLINT),
        (12, 7, C_CYAN_GLINT), (12, 24, C_GOLD_GLINT),
        (13, 7, C_WHITE), (13, 24, C_WHITE),
        (14, 7, C_CYAN_GLINT), (14, 24, C_GOLD_GLINT),
        (15, 7, C_CYAN_GLINT), (15, 24, C_GOLD_GLINT),
        (16, 8, C_CYAN_LIGHT), (16, 23, C_GOLD_LIGHT),
        (17, 8, C_CYAN_MID), (17, 23, C_GOLD_MID),
        (18, 9, C_CYAN_MID), (18, 22, C_GOLD_MID),
        (19, 10, C_CYAN_RICH), (19, 11, C_CYAN_MID), (19, 20, C_GOLD_MID), (19, 21, C_GOLD_WARM),
        (20, 12, C_CYAN_RICH), (20, 13, C_CYAN_MID), (20, 18, C_GOLD_MID), (20, 19, C_GOLD_WARM),
        (21, 14, C_CYAN_MID), (21, 15, C_CYAN_LIGHT), (21, 16, C_GOLD_LIGHT), (21, 17, C_GOLD_MID),

        # Intermediate Jewel Mantle
        (7, 14, C_CYAN_LIGHT), (7, 15, C_CYAN_GLINT), (7, 16, C_GOLD_GLINT), (7, 17, C_GOLD_LIGHT),
        (8, 12, C_CYAN_LIGHT), (8, 13, C_CYAN_GLINT), (8, 18, C_GOLD_GLINT), (8, 19, C_GOLD_LIGHT),
        (9, 10, C_CYAN_LIGHT), (9, 11, C_CYAN_GLINT), (9, 20, C_GOLD_GLINT), (9, 21, C_GOLD_LIGHT),
        (10, 9, C_CYAN_GLINT), (10, 22, C_GOLD_GLINT),
        (11, 9, C_CYAN_GLINT), (11, 22, C_GOLD_GLINT),
        (12, 8, C_CYAN_GLINT), (12, 23, C_GOLD_GLINT),
        (13, 8, C_WHITE), (13, 23, C_WHITE),
        (14, 8, C_CYAN_GLINT), (14, 23, C_GOLD_GLINT),
        (15, 9, C_CYAN_GLINT), (15, 22, C_GOLD_GLINT),
        (16, 9, C_CYAN_GLINT), (16, 22, C_GOLD_GLINT),
        (17, 10, C_CYAN_LIGHT), (17, 11, C_CYAN_GLINT), (17, 20, C_GOLD_GLINT), (17, 21, C_GOLD_LIGHT),
        (18, 12, C_CYAN_LIGHT), (18, 13, C_CYAN_GLINT), (18, 18, C_GOLD_GLINT), (18, 19, C_GOLD_LIGHT),
        (19, 14, C_CYAN_LIGHT), (19, 15, C_CYAN_GLINT), (19, 16, C_GOLD_GLINT), (19, 17, C_GOLD_LIGHT),

        # Radiant Solid White & Gem Core (10x10)
        (9, 14, C_WHITE), (9, 15, C_WHITE), (9, 16, C_WHITE), (9, 17, C_WHITE),
        (10, 12, C_CYAN_GLINT), (10, 13, C_WHITE), (10, 14, C_WHITE), (10, 15, C_WHITE), (10, 16, C_WHITE), (10, 17, C_WHITE), (10, 18, C_WHITE), (10, 19, C_GOLD_GLINT),
        (11, 11, C_CYAN_GLINT), (11, 12, C_WHITE), (11, 13, C_WHITE), (11, 14, C_WHITE), (11, 15, C_WHITE), (11, 16, C_WHITE), (11, 17, C_WHITE), (11, 18, C_WHITE), (11, 19, C_WHITE), (11, 20, C_GOLD_GLINT),
        (12, 10, C_CYAN_GLINT), (12, 11, C_WHITE), (12, 12, C_WHITE), (12, 13, C_WHITE), (12, 14, C_WHITE), (12, 15, C_WHITE), (12, 16, C_WHITE), (12, 17, C_WHITE), (12, 18, C_WHITE), (12, 19, C_WHITE), (12, 20, C_WHITE), (12, 21, C_GOLD_GLINT),
        (13, 10, C_WHITE), (13, 11, C_WHITE), (13, 12, C_WHITE), (13, 13, C_WHITE), (13, 14, C_WHITE), (13, 15, C_WHITE), (13, 16, C_WHITE), (13, 17, C_WHITE), (13, 18, C_WHITE), (13, 19, C_WHITE), (13, 20, C_WHITE), (13, 21, C_WHITE),
        (14, 10, C_CYAN_GLINT), (14, 11, C_WHITE), (14, 12, C_WHITE), (14, 13, C_WHITE), (14, 14, C_WHITE), (14, 15, C_WHITE), (14, 16, C_WHITE), (14, 17, C_WHITE), (14, 18, C_WHITE), (14, 19, C_WHITE), (14, 20, C_WHITE), (14, 21, C_GOLD_GLINT),
        (15, 11, C_CYAN_GLINT), (15, 12, C_WHITE), (15, 13, C_WHITE), (15, 14, C_WHITE), (15, 15, C_WHITE), (15, 16, C_WHITE), (15, 17, C_WHITE), (15, 18, C_WHITE), (15, 19, C_WHITE), (15, 20, C_GOLD_GLINT),
        (16, 12, C_CYAN_GLINT), (16, 13, C_WHITE), (16, 14, C_WHITE), (16, 15, C_WHITE), (16, 16, C_WHITE), (16, 17, C_WHITE), (16, 18, C_WHITE), (16, 19, C_GOLD_GLINT),
        (17, 14, C_WHITE), (17, 15, C_WHITE), (17, 16, C_WHITE), (17, 17, C_WHITE),

        # Celestial Stardust Wisps & Trail Streaming Downward
        (22, 14, C_CYAN_GLINT), (22, 15, C_CYAN_LIGHT), (22, 16, C_GOLD_LIGHT), (22, 17, C_GOLD_GLINT),
        (23, 13, C_CYAN_LIGHT), (23, 15, C_CYAN_MID), (23, 16, C_GOLD_MID), (23, 18, C_GOLD_LIGHT),
        (24, 12, C_CYAN_MID), (24, 14, C_CYAN_LIGHT), (24, 15, C_WHITE), (24, 16, C_WHITE), (24, 17, C_GOLD_LIGHT), (24, 19, C_GOLD_MID),
        (25, 13, C_CYAN_LIGHT), (25, 15, C_CYAN_MID), (25, 16, C_GOLD_MID), (25, 18, C_GOLD_LIGHT),
        (26, 14, C_CYAN_MID), (26, 15, C_CYAN_LIGHT), (26, 16, C_GOLD_LIGHT), (26, 17, C_GOLD_MID),
        (27, 14, C_CYAN_LIGHT), (27, 15, C_WHITE), (27, 16, C_WHITE), (27, 17, C_GOLD_LIGHT),
        (28, 15, C_CYAN_LIGHT), (28, 16, C_GOLD_LIGHT),
        (29, 14, C_CYAN_MID), (29, 17, C_GOLD_MID),
        (30, 15, C_CYAN_LIGHT), (30, 16, C_GOLD_LIGHT),
        (31, 15, C_CYAN_MID), (31, 16, C_GOLD_MID),

        # Delicate Floating Satellite Star Sparks
        (2, 15, C_GOLD_LIGHT), (2, 16, C_CYAN_LIGHT),
        (3, 9, C_CYAN_LIGHT), (3, 22, C_GOLD_LIGHT),
        (13, 3, C_CYAN_LIGHT), (13, 28, C_GOLD_LIGHT),
        (23, 6, C_CYAN_LIGHT), (23, 25, C_GOLD_LIGHT)
    ]
    for y, x, col in soul_f7:
        if 0 <= y < 32 and 0 <= x < 32:
            f7[y, x] = col
    frames.append(f7)

    # Combine into 256x32 spritesheet (8 frames * 32 width)
    sheet = np.zeros((32, 256, 4), dtype=np.uint8)
    for idx, f in enumerate(frames):
        sheet[:, idx*32:(idx+1)*32, :] = f

    out_img = Image.fromarray(sheet, "RGBA")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    out_img.save(output_path, "PNG")
    print(f"Generated {output_path} successfully ({out_img.size[0]}x{out_img.size[1]} px, {len(frames)} frames).")

if __name__ == "__main__":
    create_dissolve_spritesheet()
