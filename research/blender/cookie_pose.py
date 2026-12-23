"""Timing of the break, shared by the geometry and the render."""
def _e(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def sep_at(u): return .40*_e((u-.26)/.62)
def lift_at(u): return .16*_e((u-.26)/.62)
def turn_at(u): return -.5+1.02*_e(u/.8)
