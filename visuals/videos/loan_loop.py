"""THIR30 — The Loan Loop, animated (System Blueprint explainer)."""
from manim import *

CRIMSON = "#A30F2D"
RED = "#E63B50"
GOLD = "#B58A4A"
GOLD_LIGHT = "#E9D9B8"
INK = "#1B1618"
PAPER = "#FDFBF7"
SLATE = "#5C5257"

STAGES = [
    ("1 · Surprise Expense", "No starter buffer"),
    ("2 · Short on Cash", "Mid-month squeeze"),
    ("3 · Quick New Loan", "High-APR relief today"),
    ("4 · Bigger EMI Stack", "Interest eats pay"),
    ("5 · Less Free Cash", "Cycle restarts"),
]


def node(w=3.4, h=1.15):
    box = RoundedRectangle(width=w, height=h, corner_radius=0.16, stroke_width=2)
    return box


class LoanLoop(Scene):
    def construct(self):
        self.camera.background_color = INK

        title = Text("THE LOAN LOOP", font_size=40, weight=BOLD, color=PAPER)
        title.to_edge(UP, buff=0.55)
        sub = Text("A cash-flow system — not a character flaw", font_size=22, color=GOLD_LIGHT)
        sub.next_to(title, DOWN, buff=0.18)
        self.play(Write(title), run_time=1.0)
        self.play(FadeIn(sub, shift=UP * 0.2), run_time=0.6)

        # Ring
        ring = Circle(radius=2.6, color=RED, stroke_width=3)
        ring.set_fill(CRIMSON, opacity=0.12)
        center_badge = RoundedRectangle(width=2.5, height=1.15, corner_radius=0.18,
                                        fill_color=CRIMSON, fill_opacity=1, stroke_width=0)
        c1 = Text("SYSTEM", font_size=20, weight=BOLD, color=PAPER)
        c2 = Text("LOOP", font_size=20, weight=BOLD, color=GOLD_LIGHT)
        c2.next_to(c1, DOWN, buff=0.05)
        badge = VGroup(center_badge, c1, c2).move_to(ORIGIN)
        self.play(Create(ring), FadeIn(badge, scale=0.8), run_time=1.0)

        # Place 5 nodes around ring
        angles = [90, 18, -54, -126, 162]
        boxes, labels = [], []
        for i, (t, s) in enumerate(STAGES):
            b = node().set_stroke(PAPER if i < 2 else GOLD, width=2)
            b.set_fill("#2C2226", opacity=1)
            pos = ring.point_at_angle(angles[i] * DEGREES)
            direction = pos - ORIGIN
            b.shift(direction / np.linalg.norm(direction) * 3.35)
            t1 = Text(t, font_size=17, weight=BOLD, color=PAPER).move_to(b.get_center() + UP * 0.18)
            t2 = Text(s, font_size=13, color=SLATE).move_to(b.get_center() + DOWN * 0.22)
            grp = VGroup(b, t1, t2)
            boxes.append(b); labels.append(grp)

        self.play(LaggedStart(*[FadeIn(g, shift=OUT * 0.3) for g in labels], lag_ratio=0.25), run_time=1.6)

        # Rotating direction dots along the ring
        dots = VGroup(*[Dot(radius=0.09, color=GOLD) for _ in range(10)])
        for d, k in zip(dots, range(10)):
            d.move_to(ring.point_at_angle(k * 36 * DEGREES))
        self.add(dots)
        self.play(
            *(d.animate.move_to(ring.point_at_angle((k * 36 + 30) * DEGREES)) for k, d in enumerate(dots)),
            run_time=2.2, rate_func=linear,
        )

        # Break point banner
        banner = RoundedRectangle(width=6.4, height=1.0, corner_radius=0.2,
                                  fill_color=GOLD, fill_opacity=1, stroke_width=0)
        bt = Text("DAYS 10–13 BREAK THE LOOP", font_size=24, weight=BOLD, color=INK)
        banner_grp = VGroup(banner, bt).to_edge(DOWN, buff=0.5)
        self.play(FadeIn(banner_grp, shift=UP * 0.3), run_time=0.7)
        self.wait(1.2)
