"""THIR30 — After the Last EMI: the 90-day redirect, animated (Bonus explainer)."""
from manim import *

CRIMSON = "#A30F2D"
RED = "#E63B50"
GOLD = "#B58A4A"
GOLD_LIGHT = "#E9D9B8"
INK = "#1B1618"
PAPER = "#FDFBF7"
SLATE = "#5C5257"
GREEN = "#166534"


class DebtRoadmap(Scene):
    def construct(self):
        self.camera.background_color = INK

        title = Text("AFTER THE LAST EMI", font_size=40, weight=BOLD, color=PAPER)
        title.to_edge(UP, buff=0.5)
        sub = Text("Day 30 ends the loan. Day 90 builds the wealth.", font_size=21, color=GOLD_LIGHT)
        sub.next_to(title, DOWN, buff=0.16)
        self.play(Write(title), run_time=0.9)
        self.play(FadeIn(sub), run_time=0.5)

        # Step cards along the bottom
        steps = [
            ("DAY 30", "Last EMI paid", GREEN),
            ("+30 DAYS", "Paper rule: keep docs safe", GOLD),
            ("FREED EMI", "₹15,000 / month returns", RED),
            ("70 / 30", "Goals vs guilt-free life", CRIMSON),
        ]
        cards = VGroup()
        for i, (k, v, c) in enumerate(steps):
            card = RoundedRectangle(width=2.9, height=1.5, corner_radius=0.18,
                                    fill_color="#241B1E", fill_opacity=1,
                                    stroke_color=c, stroke_width=2)
            card.shift(RIGHT * (i * 3.3 - 5.0) + DOWN * 1.6)
            k_t = Text(k, font_size=16, weight=BOLD, color=c).move_to(card.get_center() + UP * 0.32)
            v_t = Text(v, font_size=14, color=PAPER).move_to(card.get_center() + DOWN * 0.22)
            cards.add(VGroup(card, k_t, v_t))
        arrows = VGroup(*[Arrow(cards[i][0].get_right() + RIGHT * 0.05,
                                cards[i + 1][0].get_left() + LEFT * 0.05,
                                stroke_width=3, color=GOLD) for i in range(3)])
        self.play(LaggedStart(*[FadeIn(c, shift=UP * 0.4) for c in cards], lag_ratio=0.2),
                  LaggedStart(*[Create(a) for a in arrows], lag_ratio=0.2), run_time=1.8)

        # 70/30 split bar
        bar_bg = RoundedRectangle(width=9.0, height=0.9, corner_radius=0.45,
                                  fill_color="#2C2226", fill_opacity=1, stroke_width=0)
        bar_bg.move_to(DOWN * 0.4)
        g70 = RoundedRectangle(width=6.3, height=0.9, corner_radius=0.45,
                               fill_color=CRIMSON, fill_opacity=1, stroke_width=0)
        g70.move_to(bar_bg.get_center() + LEFT * (9.0 - 6.3) / 2)
        p30 = RoundedRectangle(width=2.7, height=0.9, corner_radius=0.45,
                               fill_color=GOLD, fill_opacity=1, stroke_width=0)
        p30.move_to(bar_bg.get_center() + RIGHT * (9.0 - 2.7) / 2)
        l70 = Text("70% → long-term goals", font_size=16, weight=BOLD, color=PAPER).next_to(bar_bg, UP, buff=0.15)
        l30 = Text("30% → guilt-free cash", font_size=16, weight=BOLD, color=INK).next_to(p30, DOWN, buff=0.1)
        self.play(FadeIn(bar_bg), run_time=0.4)
        self.play(Create(g70), Write(l70), run_time=0.8)
        self.play(Create(p30), Write(l30), run_time=0.8)
        self.wait(1.8)
