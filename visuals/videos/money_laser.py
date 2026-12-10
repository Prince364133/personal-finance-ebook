"""THIR30 — MONEY LASER funnel, animated (Repayment Engine explainer)."""
from manim import *

CRIMSON = "#A30F2D"
RED = "#E63B50"
GOLD = "#B58A4A"
GOLD_LIGHT = "#E9D9B8"
INK = "#1B1618"
PAPER = "#FDFBF7"
SLATE = "#5C5257"
GREEN = "#166534"

LEAKS = ["OTT subs", "Impulse buys", "Idle EMI float", "Forgotten auto-debits"]


class MoneyLaser(Scene):
    def construct(self):
        self.camera.background_color = INK

        title = Text("THE MONEY LASER", font_size=42, weight=BOLD, color=PAPER)
        title.to_edge(UP, buff=0.5)
        sub = Text("One focused beam beats scattered payments", font_size=21, color=GOLD_LIGHT)
        sub.next_to(title, DOWN, buff=0.16)
        self.play(Write(title), run_time=0.9)
        self.play(FadeIn(sub), run_time=0.5)

        # Scattered leak sources on the left
        leak_nodes = VGroup()
        for i, name in enumerate(LEAKS):
            box = RoundedRectangle(width=2.5, height=0.72, corner_radius=0.14,
                                   stroke_color=RED, stroke_width=2)
            box.set_fill("#3A1B20", opacity=1)
            box.to_edge(LEFT, buff=0.7).shift(UP * (1.35 - i * 0.9))
            t = Text(name, font_size=15, color=PAPER).move_to(box)
            leak_nodes.add(VGroup(box, t))
        self.play(LaggedStart(*[FadeIn(n, shift=RIGHT * 0.4) for n in leak_nodes], lag_ratio=0.2), run_time=1.4)

        # Target on the right
        target = RoundedRectangle(width=3.0, height=1.3, corner_radius=0.2,
                                  fill_color=CRIMSON, fill_opacity=1, stroke_width=0)
        target.to_edge(RIGHT, buff=0.8)
        tt1 = Text("PRIORITY", font_size=20, weight=BOLD, color=PAPER).move_to(target.get_center() + UP * 0.22)
        tt2 = Text("TARGET #1", font_size=24, weight=BOLD, color=GOLD_LIGHT).move_to(target.get_center() + DOWN * 0.18)
        target_grp = VGroup(target, tt1, tt2)
        self.play(FadeIn(target_grp, scale=0.7), run_time=0.7)

        # Laser beam: layered lines left-center -> target
        origin = np.array([-4.2, 0.0, 0])
        dest = target.get_center() + LEFT * 1.6
        beam_core = Line(origin, dest, stroke_width=6, color=GOLD_LIGHT)
        beam_glow = Line(origin, dest, stroke_width=14, color=RED, stroke_opacity=0.35)
        beam = VGroup(beam_glow, beam_core)
        self.play(beam_glow.animate.set_opacity(0.5), beam_core.animate.set_opacity(0.9), run_time=0.4)

        # Rupee particles flowing along beam
        particles = VGroup(*[Dot(radius=0.08, color=GOLD_LIGHT) for _ in range(8)])
        for k, p in enumerate(particles):
            p.move_to(origin + (dest - origin) * (k / 8))
        self.add(particles)
        self.play(
            *(p.animate.move_to(origin + (dest - origin) * ((k + 1) / 8)) for k, p in enumerate(particles)),
            run_time=1.6, rate_func=linear,
        )

        # Result callout
        out = VGroup(
            Text("100% of freed surplus", font_size=22, weight=BOLD, color=GREEN),
            Text("→ one target at a time", font_size=18, color=PAPER),
        ).arrange(DOWN, buff=0.12).to_edge(DOWN, buff=0.55)
        self.play(LaggedStart(*[FadeIn(x, shift=UP * 0.25) for x in out], lag_ratio=0.2), run_time=0.9)
        self.wait(1.4)
