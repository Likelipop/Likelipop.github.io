#!/usr/bin/env python3
"""
Pixel Art Generator for Echoes of Bloom - Prince Davi Spritesheets.
Generates pixel-perfect 32x32 animated character spritesheets:
  1. prince_idle.png (4 frames, 128x32)
  2. prince_walk.png (6 frames, 192x32)
  3. prince_attack.png (4 frames, 128x32)
  4. prince_kiss.png (4 frames, 128x32)
  5. prince_faint.png (4 frames, 128x32)
  6. prince_dissolve.png (8 frames, 256x32)
  7. prince_davi.png (128x32 backward-compatible master spritesheet)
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

# =============================================================================
# COLOR PALETTE
# =============================================================================
C_CLEAR           = (0, 0, 0, 0)

# Crown & Gold Ornamentation
C_CROWN_HIGHLIGHT = hex_to_rgba("#FEF08A") # Light Gold
C_CROWN_MID       = hex_to_rgba("#FACC15") # Vibrant Gold
C_CROWN_DARK      = hex_to_rgba("#CA8A04") # Shaded Gold
C_RUBY_GEM        = hex_to_rgba("#EF4444") # Crown Center Ruby Gem
C_RUBY_GLINT      = hex_to_rgba("#FECACA") # Ruby Sparkle

# Hair (Noble Chestnut Brown)
C_HAIR_LIGHT      = hex_to_rgba("#8D6E63") # Highlight
C_HAIR_MID        = hex_to_rgba("#5D4037") # Midtone
C_HAIR_DARK       = hex_to_rgba("#3E2723") # Shadow
C_HAIR_DEEP       = hex_to_rgba("#271815") # Outline

# Skin & Features
C_SKIN_HIGHLIGHT  = hex_to_rgba("#FFF1E6")
C_SKIN_MID        = hex_to_rgba("#FFE4CA")
C_SKIN_SHADOW     = hex_to_rgba("#F5CBA7")
C_SKIN_BLUSH      = hex_to_rgba("#FCA5A5")
C_EYE_BLUE        = hex_to_rgba("#2563EB")
C_EYE_PUPIL       = hex_to_rgba("#1E293B")
C_EYE_WHITE       = hex_to_rgba("#FFFFFF")
C_EYE_CLOSED      = hex_to_rgba("#451A03")

# Royal Doublet & Blue Cape
C_CAPE_LIGHT      = hex_to_rgba("#60A5FA") # Cape Highlight
C_CAPE_MID        = hex_to_rgba("#2563EB") # Royal Blue Cape
C_CAPE_DARK       = hex_to_rgba("#1D4ED8") # Shaded Blue
C_CAPE_DEEP       = hex_to_rgba("#1E3A8A") # Deep Shadow

# Noble White Shirt & Golden Trim
C_SHIRT_WHITE     = hex_to_rgba("#FFFFFF")
C_SHIRT_SHADOW    = hex_to_rgba("#E2E8F0")
C_GOLD_TRIM       = hex_to_rgba("#FBBF24")
C_BELT_LEATHER    = hex_to_rgba("#78350F")
C_BELT_BUCKLE     = hex_to_rgba("#FDE047")

# Trousers & Adventuring Leather Boots
C_PANTS_MID       = hex_to_rgba("#334155") # Slate Navy Pants
C_PANTS_DARK      = hex_to_rgba("#1E293B") # Shaded Pants
C_BOOT_LEATHER    = hex_to_rgba("#78350F") # Rich Leather Boots
C_BOOT_DARK       = hex_to_rgba("#451A03") # Boot Sole & Shadow
C_BOOT_HIGHLIGHT  = hex_to_rgba("#92400E")

# Royal Steel Rapier / Blade & FX
C_STEEL_WHITE     = hex_to_rgba("#FFFFFF")
C_STEEL_LIGHT     = hex_to_rgba("#E0F2FE")
C_STEEL_MID       = hex_to_rgba("#94A3B8")
C_STEEL_DARK      = hex_to_rgba("#475569")
C_MAGIC_BLUE      = hex_to_rgba("#38BDF8")
C_MAGIC_CYAN      = hex_to_rgba("#67E8F9")
C_MAGIC_GOLD      = hex_to_rgba("#FDE047")

# Romance & Healing Hearts
C_HEART_RED       = hex_to_rgba("#F43F5E")
C_HEART_PINK      = hex_to_rgba("#FB7185")
C_HEART_LIGHT     = hex_to_rgba("#FFE4E6")

# Celestial Spirit
C_SPIRIT_CORE     = hex_to_rgba("#FFFFFF")
C_SPIRIT_GOLD     = hex_to_rgba("#FDE047")
C_SPIRIT_AMBER    = hex_to_rgba("#F59E0B")
C_SPIRIT_AURA     = hex_to_rgba("#60A5FA", 180)


def create_blank_frame():
    return np.zeros((32, 32, 4), dtype=np.uint8)

def draw_pixel(frame, y, x, color):
    if 0 <= y < 32 and 0 <= x < 32:
        frame[y, x] = color

def draw_rect(frame, y1, x1, y2, x2, color):
    for y in range(max(0, y1), min(32, y2 + 1)):
        for x in range(max(0, x1), min(32, x2 + 1)):
            frame[y, x] = color

# =============================================================================
# BASE PRINCE DRAWING PRIMITIVES
# =============================================================================

def draw_prince_head(frame, offset_y=0, offset_x=0, facing="right", eyes_closed=False, blush=False):
    cx = 16 + offset_x
    cy = 8 + offset_y

    # Hair Back / Silhouette
    draw_rect(frame, cy - 4, cx - 4, cy - 1, cx + 4, C_HAIR_MID)
    draw_rect(frame, cy - 3, cx - 5, cy + 2, cx + 5, C_HAIR_DARK)
    draw_pixel(frame, cy - 5, cx - 1, C_HAIR_LIGHT)
    draw_pixel(frame, cy - 5, cx, C_HAIR_LIGHT)

    # Face Skin
    draw_rect(frame, cy - 1, cx - 3, cy + 4, cx + 3, C_SKIN_MID)
    draw_rect(frame, cy + 3, cx - 2, cy + 4, cx + 2, C_SKIN_MID)
    draw_pixel(frame, cy + 5, cx, C_SKIN_SHADOW) # Chin

    # Golden Circlet Crown
    draw_rect(frame, cy - 3, cx - 3, cy - 2, cx + 3, C_CROWN_MID)
    draw_pixel(frame, cy - 4, cx, C_CROWN_HIGHLIGHT) # Center point
    draw_pixel(frame, cy - 4, cx - 3, C_CROWN_MID)
    draw_pixel(frame, cy - 4, cx + 3, C_CROWN_MID)
    # Ruby gem at center
    draw_pixel(frame, cy - 3, cx, C_RUBY_GEM)
    draw_pixel(frame, cy - 3, cx - 1, C_RUBY_GLINT)

    # Hair Forehead & Sides
    draw_pixel(frame, cy - 2, cx - 4, C_HAIR_MID)
    draw_pixel(frame, cy - 1, cx - 4, C_HAIR_DARK)
    draw_pixel(frame, cy, cx - 4, C_HAIR_MID)
    draw_pixel(frame, cy - 2, cx + 4, C_HAIR_MID)
    draw_pixel(frame, cy - 1, cx + 4, C_HAIR_DARK)
    draw_pixel(frame, cy, cx + 4, C_HAIR_MID)

    # Eyes & Expression
    if facing == "right":
        if eyes_closed:
            draw_pixel(frame, cy + 1, cx - 1, C_EYE_CLOSED)
            draw_pixel(frame, cy + 1, cx, C_EYE_CLOSED)
            draw_pixel(frame, cy + 1, cx + 2, C_EYE_CLOSED)
            draw_pixel(frame, cy + 1, cx + 3, C_EYE_CLOSED)
        else:
            draw_pixel(frame, cy + 1, cx - 1, C_EYE_WHITE)
            draw_pixel(frame, cy + 1, cx, C_EYE_BLUE)
            draw_pixel(frame, cy + 1, cx + 2, C_EYE_WHITE)
            draw_pixel(frame, cy + 1, cx + 3, C_EYE_BLUE)
    else: # facing left
        if eyes_closed:
            draw_pixel(frame, cy + 1, cx - 3, C_EYE_CLOSED)
            draw_pixel(frame, cy + 1, cx - 2, C_EYE_CLOSED)
            draw_pixel(frame, cy + 1, cx, C_EYE_CLOSED)
            draw_pixel(frame, cy + 1, cx + 1, C_EYE_CLOSED)
        else:
            draw_pixel(frame, cy + 1, cx - 3, C_EYE_BLUE)
            draw_pixel(frame, cy + 1, cx - 2, C_EYE_WHITE)
            draw_pixel(frame, cy + 1, cx, C_EYE_BLUE)
            draw_pixel(frame, cy + 1, cx + 1, C_EYE_WHITE)

    if blush:
        draw_pixel(frame, cy + 2, cx - 2, C_SKIN_BLUSH)
        draw_pixel(frame, cy + 2, cx + 2, C_SKIN_BLUSH)

    # Smile / Mouth
    draw_pixel(frame, cy + 3, cx, C_SKIN_SHADOW)
    draw_pixel(frame, cy + 3, cx + 1, C_SKIN_SHADOW)

def draw_prince_torso(frame, offset_y=0, offset_x=0, cape_flare=0):
    cx = 16 + offset_x
    cy = 14 + offset_y

    # Cape behind shoulders
    draw_rect(frame, cy + 1, cx - 5 - cape_flare, cy + 8, cx - 3, C_CAPE_DARK)
    draw_rect(frame, cy + 2, cx + 3, cy + 8, cx + 5 + cape_flare, C_CAPE_MID)

    # White Collar
    draw_rect(frame, cy, cx - 2, cy + 1, cx + 2, C_SHIRT_WHITE)
    draw_pixel(frame, cy + 1, cx, C_SHIRT_SHADOW)

    # Royal Blue Doublet Body
    draw_rect(frame, cy + 2, cx - 3, cy + 5, cx + 3, C_CAPE_MID)
    # Golden Trim V-Shape & Buttons
    draw_pixel(frame, cy + 2, cx - 2, C_GOLD_TRIM)
    draw_pixel(frame, cy + 3, cx - 1, C_GOLD_TRIM)
    draw_pixel(frame, cy + 4, cx, C_GOLD_TRIM)
    draw_pixel(frame, cy + 3, cx + 1, C_GOLD_TRIM)
    draw_pixel(frame, cy + 2, cx + 2, C_GOLD_TRIM)

    # Golden Belt & Buckle
    draw_rect(frame, cy + 6, cx - 3, cy + 6, cx + 3, C_BELT_LEATHER)
    draw_pixel(frame, cy + 6, cx, C_BELT_BUCKLE)
    draw_pixel(frame, cy + 6, cx + 1, C_CROWN_HIGHLIGHT)

def draw_prince_legs(frame, offset_y=0, offset_x=0, leg_pose="idle"):
    cx = 16 + offset_x
    cy = 21 + offset_y

    if leg_pose == "idle":
        # Trousers
        draw_rect(frame, cy, cx - 3, cy + 2, cx - 1, C_PANTS_MID)
        draw_rect(frame, cy, cx + 1, cy + 2, cx + 3, C_PANTS_MID)
        draw_pixel(frame, cy, cx, C_PANTS_DARK)

        # Boots
        draw_rect(frame, cy + 3, cx - 3, cy + 6, cx - 1, C_BOOT_LEATHER)
        draw_rect(frame, cy + 3, cx + 1, cy + 6, cx + 3, C_BOOT_LEATHER)
        # Boot soles & highlight
        draw_rect(frame, cy + 6, cx - 4, cy + 6, cx - 1, C_BOOT_DARK)
        draw_rect(frame, cy + 6, cx + 1, cy + 6, cx + 4, C_BOOT_DARK)
        draw_pixel(frame, cy + 3, cx - 2, C_BOOT_HIGHLIGHT)
        draw_pixel(frame, cy + 3, cx + 2, C_BOOT_HIGHLIGHT)

    elif leg_pose == "stride_left":
        # Left leg forward
        draw_rect(frame, cy, cx - 4, cy + 2, cx - 2, C_PANTS_MID)
        draw_rect(frame, cy + 3, cx - 5, cy + 6, cx - 2, C_BOOT_LEATHER)
        draw_rect(frame, cy + 6, cx - 6, cy + 6, cx - 2, C_BOOT_DARK)

        # Right leg back
        draw_rect(frame, cy, cx + 1, cy + 2, cx + 3, C_PANTS_DARK)
        draw_rect(frame, cy + 3, cx + 2, cy + 5, cx + 4, C_BOOT_DARK)
        draw_rect(frame, cy + 5, cx + 2, cy + 5, cx + 5, C_BOOT_DARK)

    elif leg_pose == "stride_right":
        # Right leg forward
        draw_rect(frame, cy, cx + 2, cy + 2, cx + 4, C_PANTS_MID)
        draw_rect(frame, cy + 3, cx + 2, cy + 6, cx + 5, C_BOOT_LEATHER)
        draw_rect(frame, cy + 6, cx + 2, cy + 6, cx + 6, C_BOOT_DARK)

        # Left leg back
        draw_rect(frame, cy, cx - 3, cy + 2, cx - 1, C_PANTS_DARK)
        draw_rect(frame, cy + 3, cx - 4, cy + 5, cx - 2, C_BOOT_DARK)
        draw_rect(frame, cy + 5, cx - 5, cy + 5, cx - 2, C_BOOT_DARK)

    elif leg_pose == "kneel":
        # Kneeling pose for sacrifice/kiss
        draw_rect(frame, cy, cx - 3, cy + 2, cx + 2, C_PANTS_MID)
        draw_rect(frame, cy + 3, cx - 4, cy + 5, cx + 3, C_BOOT_LEATHER)
        draw_rect(frame, cy + 5, cx - 5, cy + 6, cx + 4, C_BOOT_DARK)

def draw_sword_sheathed(frame, offset_y=0, offset_x=0):
    cx = 16 + offset_x
    cy = 18 + offset_y
    # Golden Hilt at hip
    draw_pixel(frame, cy - 1, cx - 4, C_CROWN_MID)
    draw_pixel(frame, cy - 2, cx - 5, C_CROWN_HIGHLIGHT)
    draw_pixel(frame, cy - 1, cx - 5, C_CROWN_DARK)
    # Scabbard angled down
    draw_pixel(frame, cy, cx - 4, C_CAPE_DEEP)
    draw_pixel(frame, cy + 1, cx - 5, C_CAPE_DEEP)
    draw_pixel(frame, cy + 2, cx - 5, C_CROWN_DARK)


# =============================================================================
# 1. GENERATE PRINCE IDLE (4 Frames, 128x32)
# =============================================================================
def generate_prince_idle():
    sheet = np.zeros((32, 128, 4), dtype=np.uint8)

    # Frame 0: Standard Noble Stance
    f0 = create_blank_frame()
    draw_prince_torso(f0, offset_y=0, offset_x=0, cape_flare=0)
    draw_prince_head(f0, offset_y=0, offset_x=0, facing="right")
    draw_prince_legs(f0, offset_y=0, offset_x=0, leg_pose="idle")
    draw_sword_sheathed(f0, offset_y=0, offset_x=0)
    draw_rect(f0, 16, 11, 19, 12, C_SHIRT_WHITE)
    draw_rect(f0, 20, 11, 21, 12, C_SKIN_MID)
    draw_rect(f0, 16, 20, 19, 21, C_SHIRT_WHITE)
    draw_rect(f0, 20, 20, 21, 21, C_SKIN_MID)

    # Frame 1: Breath In (Head & Chest rise 1px, cape flutters)
    f1 = create_blank_frame()
    draw_prince_torso(f1, offset_y=-1, offset_x=0, cape_flare=1)
    draw_prince_head(f1, offset_y=-1, offset_x=0, facing="right")
    draw_prince_legs(f1, offset_y=0, offset_x=0, leg_pose="idle")
    draw_sword_sheathed(f1, offset_y=-1, offset_x=0)
    draw_rect(f1, 15, 11, 18, 12, C_SHIRT_WHITE)
    draw_rect(f1, 19, 11, 20, 12, C_SKIN_MID)
    draw_rect(f1, 15, 20, 18, 21, C_SHIRT_WHITE)
    draw_rect(f1, 19, 20, 20, 21, C_SKIN_MID)

    # Frame 2: Peak Breath & Sword Sparkle
    f2 = create_blank_frame()
    draw_prince_torso(f2, offset_y=-1, offset_x=0, cape_flare=1)
    draw_prince_head(f2, offset_y=-1, offset_x=0, facing="right")
    draw_prince_legs(f2, offset_y=0, offset_x=0, leg_pose="idle")
    draw_sword_sheathed(f2, offset_y=-1, offset_x=0)
    draw_rect(f2, 15, 11, 18, 12, C_SHIRT_WHITE)
    draw_rect(f2, 19, 11, 20, 12, C_SKIN_MID)
    draw_rect(f2, 15, 20, 18, 21, C_SHIRT_WHITE)
    draw_rect(f2, 19, 20, 20, 21, C_SKIN_MID)
    draw_pixel(f2, 4, 16, C_STEEL_WHITE)
    draw_pixel(f2, 16, 11, C_STEEL_WHITE)

    # Frame 3: Settling Down
    f3 = create_blank_frame()
    draw_prince_torso(f3, offset_y=0, offset_x=0, cape_flare=0)
    draw_prince_head(f3, offset_y=0, offset_x=0, facing="right")
    draw_prince_legs(f3, offset_y=0, offset_x=0, leg_pose="idle")
    draw_sword_sheathed(f3, offset_y=0, offset_x=0)
    draw_rect(f3, 16, 11, 19, 12, C_SHIRT_WHITE)
    draw_rect(f3, 20, 11, 21, 12, C_SKIN_MID)
    draw_rect(f3, 16, 20, 19, 21, C_SHIRT_WHITE)
    draw_rect(f3, 20, 20, 21, 21, C_SKIN_MID)

    sheet[:, 0:32] = f0
    sheet[:, 32:64] = f1
    sheet[:, 64:96] = f2
    sheet[:, 96:128] = f3

    return Image.fromarray(sheet, "RGBA")


# =============================================================================
# 2. GENERATE PRINCE WALK (6 Frames, 192x32)
# =============================================================================
def generate_prince_walk():
    sheet = np.zeros((32, 192, 4), dtype=np.uint8)

    frames_data = [
        (0, "stride_left", 2, "arm_swing_1"),
        (-1, "idle", 1, "arm_mid"),
        (0, "stride_right", 2, "arm_swing_2"),
        (0, "stride_right", 3, "arm_swing_2"),
        (-1, "idle", 1, "arm_mid"),
        (0, "stride_left", 3, "arm_swing_1"),
    ]

    for idx, (oy, leg_pose, cape_flare, arm_pose) in enumerate(frames_data):
        f = create_blank_frame()
        draw_prince_torso(f, offset_y=oy, offset_x=0, cape_flare=cape_flare)
        draw_prince_head(f, offset_y=oy, offset_x=0, facing="right")
        draw_prince_legs(f, offset_y=0, offset_x=0, leg_pose=leg_pose)
        draw_sword_sheathed(f, offset_y=oy, offset_x=0)

        cy = 16 + oy
        if arm_pose == "arm_swing_1":
            draw_rect(f, cy, 18, cy + 3, 19, C_SHIRT_WHITE)
            draw_rect(f, cy + 4, 19, cy + 5, 20, C_SKIN_MID)
            draw_rect(f, cy, 12, cy + 3, 13, C_SHIRT_WHITE)
            draw_rect(f, cy + 3, 11, cy + 4, 12, C_SKIN_MID)
        elif arm_pose == "arm_swing_2":
            draw_rect(f, cy, 13, cy + 3, 14, C_SHIRT_WHITE)
            draw_rect(f, cy + 4, 12, cy + 5, 13, C_SKIN_MID)
            draw_rect(f, cy, 18, cy + 3, 19, C_SHIRT_WHITE)
            draw_rect(f, cy + 3, 20, cy + 4, 21, C_SKIN_MID)
        else:
            draw_rect(f, cy, 12, cy + 3, 13, C_SHIRT_WHITE)
            draw_rect(f, cy + 4, 12, cy + 5, 13, C_SKIN_MID)
            draw_rect(f, cy, 19, cy + 3, 20, C_SHIRT_WHITE)
            draw_rect(f, cy + 4, 19, cy + 5, 20, C_SKIN_MID)

        sheet[:, idx*32:(idx+1)*32] = f

    return Image.fromarray(sheet, "RGBA")


# =============================================================================
# 3. GENERATE PRINCE ATTACK (4 Frames, 128x32)
# =============================================================================
def generate_prince_attack():
    sheet = np.zeros((32, 128, 4), dtype=np.uint8)

    # Frame 0: Windup / Ready Stance
    f0 = create_blank_frame()
    draw_prince_torso(f0, offset_y=0, offset_x=-2, cape_flare=1)
    draw_prince_head(f0, offset_y=0, offset_x=-2, facing="right")
    draw_prince_legs(f0, offset_y=0, offset_x=-2, leg_pose="stride_left")
    draw_rect(f0, 8, 8, 14, 9, C_STEEL_MID)
    draw_rect(f0, 6, 8, 7, 9, C_STEEL_WHITE)
    draw_pixel(f0, 15, 8, C_CROWN_MID)
    draw_pixel(f0, 16, 9, C_SKIN_MID)
    draw_pixel(f0, 5, 8, C_MAGIC_CYAN)

    # Frame 1: Thrust & Radiant Energy Extension
    f1 = create_blank_frame()
    draw_prince_torso(f1, offset_y=0, offset_x=1, cape_flare=2)
    draw_prince_head(f1, offset_y=0, offset_x=1, facing="right")
    draw_prince_legs(f1, offset_y=0, offset_x=1, leg_pose="stride_right")
    draw_rect(f1, 16, 18, 17, 21, C_SHIRT_WHITE)
    draw_rect(f1, 16, 22, 17, 23, C_SKIN_MID)
    draw_pixel(f1, 15, 23, C_CROWN_MID)
    draw_rect(f1, 16, 24, 16, 30, C_STEEL_WHITE)
    draw_pixel(f1, 17, 25, C_MAGIC_BLUE)
    draw_pixel(f1, 15, 29, C_MAGIC_GOLD)
    draw_pixel(f1, 16, 31, C_STEEL_WHITE)

    # Frame 2: Radiant Crescent Slash Arc (Holy Burst)
    f2 = create_blank_frame()
    draw_prince_torso(f2, offset_y=0, offset_x=2, cape_flare=3)
    draw_prince_head(f2, offset_y=0, offset_x=2, facing="right")
    draw_prince_legs(f2, offset_y=0, offset_x=2, leg_pose="stride_right")
    draw_rect(f2, 17, 18, 18, 22, C_SHIRT_WHITE)
    draw_rect(f2, 18, 23, 19, 24, C_SKIN_MID)
    arc_pixels = [
        (8, 24, C_MAGIC_CYAN), (9, 25, C_STEEL_WHITE), (10, 26, C_MAGIC_GOLD),
        (11, 28, C_STEEL_WHITE), (12, 29, C_MAGIC_CYAN), (13, 30, C_STEEL_WHITE),
        (14, 30, C_MAGIC_GOLD), (15, 31, C_STEEL_WHITE), (16, 31, C_STEEL_WHITE),
        (17, 30, C_MAGIC_GOLD), (18, 30, C_STEEL_WHITE), (19, 29, C_MAGIC_CYAN),
        (20, 28, C_STEEL_WHITE), (21, 26, C_MAGIC_GOLD), (22, 25, C_STEEL_WHITE),
        (23, 24, C_MAGIC_CYAN),
        (13, 27, C_MAGIC_GOLD), (14, 28, C_STEEL_WHITE), (15, 28, C_MAGIC_CYAN),
        (16, 28, C_STEEL_WHITE), (17, 28, C_MAGIC_GOLD), (18, 27, C_MAGIC_CYAN),
        (6, 26, C_MAGIC_GOLD), (25, 26, C_MAGIC_GOLD), (15, 31, C_STEEL_WHITE)
    ]
    for y, x, col in arc_pixels:
        draw_pixel(f2, y, x, col)

    # Frame 3: Heroic Follow-Through Guard
    f3 = create_blank_frame()
    draw_prince_torso(f3, offset_y=0, offset_x=1, cape_flare=1)
    draw_prince_head(f3, offset_y=0, offset_x=1, facing="right")
    draw_prince_legs(f3, offset_y=0, offset_x=1, leg_pose="idle")
    draw_rect(f3, 16, 17, 17, 19, C_SHIRT_WHITE)
    draw_rect(f3, 17, 20, 18, 21, C_SKIN_MID)
    draw_pixel(f3, 18, 21, C_CROWN_MID)
    draw_pixel(f3, 19, 22, C_STEEL_WHITE)
    draw_pixel(f3, 20, 23, C_STEEL_WHITE)
    draw_pixel(f3, 21, 24, C_STEEL_LIGHT)
    draw_pixel(f3, 22, 25, C_STEEL_WHITE)
    draw_pixel(f3, 12, 27, C_MAGIC_GOLD)
    draw_pixel(f3, 17, 29, C_MAGIC_CYAN)
    draw_pixel(f3, 23, 28, C_MAGIC_GOLD)

    sheet[:, 0:32] = f0
    sheet[:, 32:64] = f1
    sheet[:, 64:96] = f2
    sheet[:, 96:128] = f3

    return Image.fromarray(sheet, "RGBA")


# =============================================================================
# 4. GENERATE PRINCE KISS (4 Frames, 128x32)
# =============================================================================
def generate_prince_kiss():
    sheet = np.zeros((32, 128, 4), dtype=np.uint8)

    # Frame 0: Approaching with tender affection
    f0 = create_blank_frame()
    draw_prince_torso(f0, offset_y=0, offset_x=1, cape_flare=1)
    draw_prince_head(f0, offset_y=0, offset_x=1, facing="right", blush=True)
    draw_prince_legs(f0, offset_y=0, offset_x=1, leg_pose="stride_right")
    draw_rect(f0, 17, 18, 18, 21, C_SHIRT_WHITE)
    draw_rect(f0, 18, 22, 19, 24, C_SKIN_MID)

    # Frame 1: Leaning in close, bowing head tenderly
    f1 = create_blank_frame()
    draw_prince_torso(f1, offset_y=1, offset_x=2, cape_flare=1)
    draw_prince_head(f1, offset_y=1, offset_x=3, facing="right", eyes_closed=True, blush=True)
    draw_prince_legs(f1, offset_y=0, offset_x=2, leg_pose="kneel")
    draw_rect(f1, 18, 19, 19, 23, C_SHIRT_WHITE)
    draw_rect(f1, 19, 24, 20, 26, C_SKIN_MID)

    # Frame 2: The Sacred Devotion Kiss + Radiant Glowing Hearts
    f2 = create_blank_frame()
    draw_prince_torso(f2, offset_y=1, offset_x=3, cape_flare=1)
    draw_prince_head(f2, offset_y=1, offset_x=4, facing="right", eyes_closed=True, blush=True)
    draw_prince_legs(f2, offset_y=0, offset_x=2, leg_pose="kneel")
    draw_rect(f2, 18, 20, 19, 24, C_SHIRT_WHITE)
    draw_rect(f2, 19, 25, 20, 27, C_SKIN_MID)

    heart_pixels = [
        (2, 23, C_HEART_PINK), (2, 24, C_HEART_RED), (2, 26, C_HEART_RED), (2, 27, C_HEART_PINK),
        (3, 22, C_HEART_PINK), (3, 23, C_HEART_LIGHT), (3, 24, C_HEART_RED), (3, 25, C_HEART_RED), (3, 26, C_HEART_RED), (3, 27, C_HEART_LIGHT), (3, 28, C_HEART_PINK),
        (4, 22, C_HEART_RED), (4, 23, C_HEART_RED), (4, 24, C_HEART_RED), (4, 25, C_HEART_RED), (4, 26, C_HEART_RED), (4, 27, C_HEART_RED), (4, 28, C_HEART_RED),
        (5, 23, C_HEART_RED), (5, 24, C_HEART_RED), (5, 25, C_HEART_RED), (5, 26, C_HEART_RED), (5, 27, C_HEART_RED),
        (6, 24, C_HEART_RED), (6, 25, C_HEART_RED), (6, 26, C_HEART_RED),
        (7, 25, C_HEART_RED),
        (1, 22, C_MAGIC_GOLD), (1, 29, C_MAGIC_GOLD), (4, 20, C_MAGIC_CYAN), (4, 30, C_MAGIC_CYAN), (8, 23, C_MAGIC_GOLD), (8, 27, C_MAGIC_GOLD)
    ]
    for y, x, col in heart_pixels:
        draw_pixel(f2, y, x, col)

    # Frame 3: Gently pulling back with a warm smile
    f3 = create_blank_frame()
    draw_prince_torso(f3, offset_y=1, offset_x=2, cape_flare=0)
    draw_prince_head(f3, offset_y=0, offset_x=2, facing="right", blush=True)
    draw_prince_legs(f3, offset_y=0, offset_x=2, leg_pose="kneel")
    draw_rect(f3, 17, 18, 18, 22, C_SHIRT_WHITE)
    draw_rect(f3, 18, 23, 19, 25, C_SKIN_MID)
    draw_pixel(f3, 3, 25, C_HEART_RED)
    draw_pixel(f3, 2, 24, C_HEART_PINK)
    draw_pixel(f3, 2, 26, C_HEART_PINK)
    draw_pixel(f3, 6, 28, C_HEART_RED)
    draw_pixel(f3, 5, 29, C_HEART_PINK)
    draw_pixel(f3, 8, 23, C_MAGIC_GOLD)

    sheet[:, 0:32] = f0
    sheet[:, 32:64] = f1
    sheet[:, 64:96] = f2
    sheet[:, 96:128] = f3

    return Image.fromarray(sheet, "RGBA")


# =============================================================================
# 5. GENERATE PRINCE FAINT (4 Frames, 128x32)
# =============================================================================
def generate_prince_faint():
    sheet = np.zeros((32, 128, 4), dtype=np.uint8)

    # Frame 0: Clutching chest in exhaustion
    f0 = create_blank_frame()
    draw_prince_torso(f0, offset_y=1, offset_x=0, cape_flare=0)
    draw_prince_head(f0, offset_y=1, offset_x=0, facing="right", eyes_closed=True)
    draw_prince_legs(f0, offset_y=1, offset_x=0, leg_pose="idle")
    draw_rect(f0, 16, 14, 18, 17, C_SKIN_MID)
    draw_pixel(f0, 16, 15, C_SPIRIT_GOLD)
    draw_pixel(f0, 17, 16, C_STEEL_WHITE)

    # Frame 1: Dropping to knees, peaceful smile
    f1 = create_blank_frame()
    draw_prince_torso(f1, offset_y=3, offset_x=0, cape_flare=1)
    draw_prince_head(f1, offset_y=3, offset_x=0, facing="right", eyes_closed=True)
    draw_prince_legs(f1, offset_y=0, offset_x=0, leg_pose="kneel")
    draw_rect(f1, 19, 13, 21, 15, C_SKIN_MID)
    draw_rect(f1, 19, 17, 21, 19, C_SKIN_MID)
    draw_pixel(f1, 12, 12, C_SPIRIT_GOLD)
    draw_pixel(f1, 10, 20, C_SPIRIT_GOLD)

    # Frame 2: Body collapsing forward, disintegrating into ascending stardust
    f2 = create_blank_frame()
    draw_prince_legs(f2, offset_y=3, offset_x=0, leg_pose="kneel")
    draw_prince_torso(f2, offset_y=6, offset_x=2, cape_flare=2)
    draw_prince_head(f2, offset_y=7, offset_x=4, facing="right", eyes_closed=True)
    particles_f2 = [
        (8, 14, C_SPIRIT_GOLD), (6, 18, C_SPIRIT_CORE), (10, 22, C_SPIRIT_AMBER),
        (14, 10, C_SPIRIT_GOLD), (12, 24, C_SPIRIT_CORE), (4, 16, C_SPIRIT_GOLD)
    ]
    for y, x, col in particles_f2:
        draw_pixel(f2, y, x, col)

    # Frame 3: Physical body dissolved, Crown and Guardian Celestial Orb ascending
    f3 = create_blank_frame()
    draw_rect(f3, 9, 13, 17, 19, C_SPIRIT_AURA)
    draw_rect(f3, 10, 12, 16, 20, C_SPIRIT_AURA)
    draw_rect(f3, 11, 14, 15, 18, C_SPIRIT_AMBER)
    draw_rect(f3, 12, 15, 14, 17, C_SPIRIT_GOLD)
    draw_pixel(f3, 13, 16, C_SPIRIT_CORE)
    draw_rect(f3, 5, 13, 6, 19, C_CROWN_MID)
    draw_pixel(f3, 4, 16, C_RUBY_GEM)
    draw_pixel(f3, 4, 13, C_CROWN_HIGHLIGHT)
    draw_pixel(f3, 4, 19, C_CROWN_HIGHLIGHT)
    draw_pixel(f3, 13, 10, C_SPIRIT_CORE)
    draw_pixel(f3, 13, 22, C_SPIRIT_CORE)
    draw_pixel(f3, 7, 16, C_SPIRIT_CORE)
    draw_pixel(f3, 19, 16, C_SPIRIT_CORE)

    sheet[:, 0:32] = f0
    sheet[:, 32:64] = f1
    sheet[:, 64:96] = f2
    sheet[:, 96:128] = f3

    return Image.fromarray(sheet, "RGBA")


# =============================================================================
# 6. GENERATE PRINCE DISSOLVE (8 Frames, 256x32)
# =============================================================================
def generate_prince_dissolve():
    sheet = np.zeros((32, 256, 4), dtype=np.uint8)

    faint_img = generate_prince_faint()
    faint_arr = np.array(faint_img)

    sheet[:, 0:128] = faint_arr

    # Frame 4: Guardian Spirit expanding wings of light
    f4 = create_blank_frame()
    draw_rect(f4, 4, 13, 5, 19, C_CROWN_MID)
    draw_pixel(f4, 3, 16, C_RUBY_GEM)
    draw_rect(f4, 8, 12, 18, 20, C_SPIRIT_AURA)
    draw_rect(f4, 10, 13, 16, 19, C_SPIRIT_AMBER)
    draw_rect(f4, 11, 14, 15, 18, C_SPIRIT_GOLD)
    draw_rect(f4, 12, 15, 14, 17, C_SPIRIT_CORE)
    draw_pixel(f4, 9, 9, C_MAGIC_CYAN)
    draw_pixel(f4, 8, 8, C_STEEL_WHITE)
    draw_pixel(f4, 9, 23, C_MAGIC_CYAN)
    draw_pixel(f4, 8, 24, C_STEEL_WHITE)

    # Frame 5: Radiant Pulse & Orbiting Stardust
    f5 = create_blank_frame()
    draw_rect(f5, 3, 13, 4, 19, C_CROWN_MID)
    draw_pixel(f5, 2, 16, C_RUBY_GEM)
    draw_rect(f5, 7, 11, 19, 21, C_SPIRIT_AURA)
    draw_rect(f5, 9, 13, 17, 19, C_SPIRIT_GOLD)
    draw_rect(f5, 11, 14, 15, 18, C_SPIRIT_CORE)
    draw_pixel(f5, 6, 12, C_MAGIC_GOLD)
    draw_pixel(f5, 20, 20, C_MAGIC_GOLD)
    draw_pixel(f5, 13, 7, C_MAGIC_CYAN)
    draw_pixel(f5, 13, 25, C_MAGIC_CYAN)

    # Frame 6: Brilliant Celestial Guardian Spirit
    f6 = create_blank_frame()
    draw_rect(f6, 3, 13, 4, 19, C_CROWN_MID)
    draw_pixel(f6, 2, 16, C_RUBY_GEM)
    draw_rect(f6, 8, 12, 18, 20, C_SPIRIT_AURA)
    draw_rect(f6, 10, 14, 16, 18, C_SPIRIT_GOLD)
    draw_rect(f6, 12, 15, 14, 17, C_SPIRIT_CORE)
    draw_pixel(f6, 8, 8, C_HEART_PINK)
    draw_pixel(f6, 8, 24, C_HEART_PINK)
    draw_pixel(f6, 18, 10, C_MAGIC_GOLD)
    draw_pixel(f6, 18, 22, C_MAGIC_GOLD)

    # Frame 7: Eternal Guardian Star
    f7 = create_blank_frame()
    draw_rect(f7, 4, 13, 5, 19, C_CROWN_MID)
    draw_pixel(f7, 3, 16, C_RUBY_GEM)
    draw_rect(f7, 9, 13, 17, 19, C_SPIRIT_AURA)
    draw_rect(f7, 11, 14, 15, 18, C_SPIRIT_GOLD)
    draw_pixel(f7, 13, 16, C_SPIRIT_CORE)
    draw_pixel(f7, 8, 16, C_STEEL_WHITE)
    draw_pixel(f7, 18, 16, C_STEEL_WHITE)
    draw_pixel(f7, 13, 11, C_STEEL_WHITE)
    draw_pixel(f7, 13, 21, C_STEEL_WHITE)

    sheet[:, 128:160] = f4
    sheet[:, 160:192] = f5
    sheet[:, 192:224] = f6
    sheet[:, 224:256] = f7

    return Image.fromarray(sheet, "RGBA")


def main():
    char_dir = "public/games/echoes-of-bloom/characters"
    os.makedirs(char_dir, exist_ok=True)

    print("Generating Prince Davi Pixel Art Spritesheets...")

    idle_img = generate_prince_idle()
    idle_path = os.path.join(char_dir, "prince_idle.png")
    idle_img.save(idle_path)
    print(f"✓ Saved {idle_path} (size: {idle_img.size})")

    walk_img = generate_prince_walk()
    walk_path = os.path.join(char_dir, "prince_walk.png")
    walk_img.save(walk_path)
    print(f"✓ Saved {walk_path} (size: {walk_img.size})")

    attack_img = generate_prince_attack()
    attack_path = os.path.join(char_dir, "prince_attack.png")
    attack_img.save(attack_path)
    print(f"✓ Saved {attack_path} (size: {attack_img.size})")

    kiss_img = generate_prince_kiss()
    kiss_path = os.path.join(char_dir, "prince_kiss.png")
    kiss_img.save(kiss_path)
    print(f"✓ Saved {kiss_path} (size: {kiss_img.size})")

    faint_img = generate_prince_faint()
    faint_path = os.path.join(char_dir, "prince_faint.png")
    faint_img.save(faint_path)
    print(f"✓ Saved {faint_path} (size: {faint_img.size})")

    dissolve_img = generate_prince_dissolve()
    dissolve_path = os.path.join(char_dir, "prince_dissolve.png")
    dissolve_img.save(dissolve_path)
    print(f"✓ Saved {dissolve_path} (size: {dissolve_img.size})")

    davi_path = os.path.join(char_dir, "prince_davi.png")
    idle_img.save(davi_path)
    print(f"✓ Updated master {davi_path} to pixel art spritesheet (size: {idle_img.size})")

if __name__ == "__main__":
    main()
