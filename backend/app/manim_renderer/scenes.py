SCENES = {
    "quadratic_formula": '''from manim import *
class QuadraticFormula(Scene):
    def construct(self):
        eq = MathTex(r"ax^2 + bx + c = 0").scale(1.3)
        self.play(Write(eq))
        self.wait(0.8)
        self.play(eq.animate.to_edge(UP))
        d_label = MathTex(r"D = b^2 - 4ac").scale(1.2)
        self.play(Write(d_label))
        self.wait(0.8)
        self.play(d_label.animate.shift(UP * 0.5))
        roots = MathTex(r"x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}").scale(1.2).next_to(d_label, DOWN, buff=0.8)
        self.play(Write(roots))
        self.wait(0.5)
        box = SurroundingRectangle(roots, color=YELLOW, buff=0.25, corner_radius=0.1)
        self.play(Create(box))
        self.wait(1.5)
''',

    "pythagorean": '''from manim import *
class Pythagorean(Scene):
    def construct(self):
        A, B, C = [-2,-1.5,0], [2,-1.5,0], [2,1.5,0]
        tri = Polygon(A, B, C, color=WHITE, stroke_width=3)
        a_l = MathTex("a").next_to(Line(A,B), DOWN, buff=0.2)
        b_l = MathTex("b").next_to(Line(B,C), RIGHT, buff=0.2)
        c_l = MathTex("c").move_to([-0.3, 0.2, 0])
        self.play(Create(tri), Write(a_l), Write(b_l), Write(c_l))
        self.wait(1)
        formula = MathTex(r"a^2 + b^2 = c^2", color=YELLOW).scale(1.5).to_edge(UP)
        self.play(Write(formula))
        self.wait(2)
''',

    "derivative_tangent": '''from manim import *
class DerivativeTangent(Scene):
    def construct(self):
        axes = Axes(x_range=[-1,5,1], y_range=[-1,10,2], x_length=6, y_length=5, axis_config={"include_numbers":True}).add_coordinates()
        graph = axes.plot(lambda x: x**2, x_range=[0,3.2], color=BLUE)
        self.play(Create(axes), Create(graph))
        self.wait(0.5)
        x = ValueTracker(0.5)
        dot = always_redraw(lambda: Dot(axes.c2p(x.get_value(), x.get_value()**2), color=YELLOW))
        tangent = always_redraw(lambda: axes.get_secant_slope_group(x=x.get_value(), graph=graph, dx=0.01, secant_line_color=RED, secant_line_length=3))
        self.play(Create(dot))
        self.add(tangent)
        self.play(x.animate.set_value(2.5), run_time=5, rate_func=smooth)
        self.wait(1)
        deriv = MathTex(r"f\\'(x) = \\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}").scale(0.9).to_edge(UP)
        self.play(Write(deriv))
        self.wait(2)
''',

    "unit_circle_trig": '''from manim import *
import numpy as np
class UnitCircleTrig(Scene):
    def construct(self):
        circle = Circle(radius=2, color=WHITE)
        axes = Axes(x_range=[-2.5,2.5], y_range=[-2.5,2.5], x_length=5, y_length=5)
        self.play(Create(axes), Create(circle))
        angle = ValueTracker(0)
        radius = always_redraw(lambda: Line(ORIGIN, [2*np.cos(angle.get_value()),2*np.sin(angle.get_value()),0], color=YELLOW))
        dot = always_redraw(lambda: Dot([2*np.cos(angle.get_value()),2*np.sin(angle.get_value()),0], color=YELLOW))
        sin_line = always_redraw(lambda: Line([2*np.cos(angle.get_value()),0,0],[2*np.cos(angle.get_value()),2*np.sin(angle.get_value()),0], color=RED, stroke_width=4))
        cos_line = always_redraw(lambda: Line(ORIGIN,[2*np.cos(angle.get_value()),0,0], color=BLUE, stroke_width=4))
        self.play(Create(radius), Create(dot), Create(sin_line), Create(cos_line))
        self.play(angle.animate.set_value(2*PI), run_time=6, rate_func=linear)
        self.wait(1)
''',

    "solve_linear_system": '''from manim import *
class SolveLinearSystem(Scene):
    def construct(self):
        sys = MathTex(r"\\begin{cases}2x+y=5\\\\x-y=1\\end{cases}").scale(1.3)
        self.play(Write(sys))
        self.wait(0.8)
        self.play(sys.animate.to_edge(UP))
        steps = [r"y=5-2x", r"x-(5-2x)=1", r"3x=6\\Rightarrow x=2", r"y=5-4=1"]
        prev = sys
        for s in steps:
            tex = MathTex(s).scale(1.1).next_to(prev, DOWN, buff=0.5)
            self.play(Write(tex))
            self.wait(0.6)
            prev = tex
        ans = MathTex(r"(x,y)=(2,1)", color=GREEN).scale(1.3).next_to(prev, DOWN, buff=0.7)
        box = SurroundingRectangle(ans, color=GREEN, buff=0.15)
        self.play(Write(ans), Create(box))
        self.wait(2)
''',

    "integral_area": '''from manim import *
class IntegralArea(Scene):
    def construct(self):
        axes = Axes(x_range=[-0.5,4,1], y_range=[-0.5,5,1], x_length=6, y_length=4, axis_config={"include_numbers":True}).add_coordinates()
        graph = axes.plot(lambda x: 0.5*x**2, x_range=[0,3.5], color=BLUE)
        self.play(Create(axes), Create(graph))
        self.wait(0.5)
        area = axes.get_area(graph, x_range=[1,3], color=[BLUE, GREEN], opacity=0.4)
        self.play(FadeIn(area))
        self.wait(0.5)
        integral = MathTex(r"\\int_1^3\\frac{x^2}{2}\\,dx=\\frac{x^3}{6}\\bigg|_1^3=\\frac{26}{6}").scale(0.9).to_edge(UP)
        self.play(Write(integral))
        self.wait(2)
''',

    "matrix_transformation": '''from manim import *
class MatrixTransformation(Scene):
    def construct(self):
        grid = NumberPlane(x_range=[-4,4], y_range=[-4,4])
        self.play(Create(grid), run_time=1.5)
        v = Arrow(ORIGIN, [1,2,0], color=YELLOW, buff=0)
        self.play(Create(v))
        self.wait(0.5)
        mat = [[2,1],[1,1]]
        label = MathTex(r"A=\\begin{pmatrix}2&1\\\\1&1\\end{pmatrix}").to_corner(UR)
        self.play(Write(label))
        self.play(ApplyMatrix(mat, grid), ApplyMatrix(mat, v), run_time=3)
        res = MathTex(r"A\\vec{v}=\\begin{pmatrix}4\\\\3\\end{pmatrix}", color=GREEN).to_corner(UL)
        self.play(Write(res))
        self.wait(2)
''',

    "limit_sinx_x": '''from manim import *
import numpy as np
class LimitSinXoverX(Scene):
    def construct(self):
        title = MathTex(r"\\lim_{x\\to 0}\\frac{\\sin x}{x}=1").scale(1.5)
        self.play(Write(title))
        self.wait(0.8)
        self.play(title.animate.to_edge(UP).scale(0.7))
        axes = Axes(x_range=[-4,4,1], y_range=[-0.5,1.5,0.5], x_length=7, y_length=4, axis_config={"include_numbers":True}).shift(DOWN*0.5)
        f = axes.plot(lambda x: np.sin(x)/x if abs(x)>0.001 else 1, x_range=[-4,4], color=BLUE)
        one = DashedLine(axes.c2p(-4,1), axes.c2p(4,1), color=RED)
        self.play(Create(axes), Create(f), Create(one))
        dot = Dot(axes.c2p(0,1), color=YELLOW)
        self.play(FadeIn(dot))
        self.wait(2)
''',
}

SCENE_INFO = [
    {"id": "quadratic_formula", "title": "Квадратное уравнение", "description": "Формула дискриминанта и корней", "icon": "📐"},
    {"id": "pythagorean", "title": "Теорема Пифагора", "description": "a² + b² = c² с треугольником", "icon": "📏"},
    {"id": "derivative_tangent", "title": "Производная", "description": "Касательная скользит по параболе", "icon": "📈"},
    {"id": "unit_circle_trig", "title": "Единичная окружность", "description": "sin и cos при вращении", "icon": "🔵"},
    {"id": "solve_linear_system", "title": "Система уравнений", "description": "Пошаговое решение подстановкой", "icon": "🔢"},
    {"id": "integral_area", "title": "Определённый интеграл", "description": "Площадь под параболой", "icon": "📊"},
    {"id": "matrix_transformation", "title": "Матрица", "description": "Линейное преобразование плоскости", "icon": "🔲"},
    {"id": "limit_sinx_x", "title": "Предел", "description": "lim sin(x)/x = 1 с графиком", "icon": "∞"},
]
