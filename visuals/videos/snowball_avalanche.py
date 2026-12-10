"""THIR30 — Snowball vs Avalanche, animated (Week 3 explainer)."""
from manim import *

CRIMSON = "#A30F2D"
RED = "#E63B50"
GOLD = "#B58A4A"
GOLD_LIGHT = "#E9D9B8"
INK = "#1B1618"
PAPER = "#FDFBF7"
SLATE = "#5C5257"
GREEN = "#166534"


def plot_points(data, x0, y0, sx, sy):
    pts = [
        np.array([x0 + i * sx, y0 + v * sy, 0])
        for i, v in enumerate(data)
    ]
    return VMobject().set_points_as_corners(pts)


class SnowballAvalanche(Scene):
    def construct(self):
        self.camera.background_color = INK

        title = Text("SNOWBALL vs AVALANCHE", font_size=38, weight=BOLD, color=PAPER)
        title.to_edge(UP, buff=0.5)
        sub = Text("Same ₹5,45,000 stack · different order · different interest", font_size=20, color=GOLD_LIGHT)
        sub.next_to(title, DOWN, buff=0.16)
        self.play(Write(title), run_time=0.9)
        self.play(FadeIn(sub), run_time=0.5)

        # Chart frame (no LaTeX numbers)
        origin = np.array([-5.4, -2.2, 0])
        x_axis = Line(origin, origin + RIGHT * 10.8, stroke_color=SLATE, stroke_width=2)
        y_axis = Line(origin, origin + UP * 3.6, stroke_color=SLATE, stroke_width=2)
        xlab = Text("Months →", font_size=15, color=SLATE).next_to(x_axis, DOWN, buff=0.12)
        ylab = Text("Debt left", font_size=15, color=SLATE).next_to(y_axis, LEFT, buff=0.12).rotate(PI / 2)
        self.play(Create(x_axis), Create(y_axis), FadeIn(xlab), FadeIn(ylab), run_time=0.8)

        # Debt curves (illustrative shapes)
        av_data = [5.4 - 0.72 * i for i in range(8)]
        sn_data = [max(0.0, 5.4 - 0.30 * i - 0.02 * i * i) for i in range(19)]
        av = plot_points(av_data, *origin[:2], 1.35, 0.62).set_stroke(GOLD, width=5)
        sn = plot_points(sn_data, *origin[:2], 0.58, 0.62).set_stroke(RED, width=5)
        av_lbl = Text("Avalanche · highest APR first", font_size=15, color=GOLD)
        av_lbl.next_to(av, RIGHT, buff=0.15)
        sn_lbl = Text("Snowball · smallest first", font_size=15, color=RED)
        sn_lbl.next_to(sn, RIGHT, buff=0.15).shift(DOWN * 0.55)
        self.play(Create(av), Write(av_lbl), run_time=1.2)
        self.play(Create(sn), Write(sn_lbl), run_time=1.5)

        # Verdict panel
        panel = RoundedRectangle(width=6.0, height=2.1, corner_radius=0.2,
                                 fill_color="#241B1E", fill_opacity=1, stroke_color=GOLD, stroke_width=1.5)
        panel.to_edge(UP, buff=1.45)
        rows = VGroup(
            Text("Avalanche saves ~₹1,211 more interest", font_size=20, weight=BOLD, color=GOLD_LIGHT),
            Text("Snowball closes a loan in Month 7 → motivation", font_size=16, color=PAPER),
            Text("Day 17 rule: match the strategy to your psychology", font_size=15, color=SLATE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.2)
        rows.move_to(panel.get_center()).shift(LEFT * 0.45)
        self.play(FadeIn(panel), LaggedStart(*[FadeIn(r, shift=RIGHT * 0.2) for r in rows], lag_ratio=0.2), run_time=1.2)
        self.wait(1.6)
