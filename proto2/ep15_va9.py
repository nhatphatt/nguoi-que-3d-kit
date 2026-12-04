import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io
D=__P2__ + ''
def ed(p, reps):
    s=io.open(D+p,encoding='utf-8').read()
    for a,b in reps:
        assert a in s,(p,a[:90]); s=s.replace(a,b,1)
    io.open(D+p,'w',encoding='utf-8',newline='\n').write(s)
ed('ep15_shots_v.js',[("  const p = rmp(t, T5 - 0.02","  if (t >= S0(6)) { direct2(t); return; }\n  const p = rmp(t, T5 - 0.02"),
 ("const ease = (t, a, b)","const W15 = { eyes: 'wide', brows: true, browUp: 10, mouth: 'none' };\nconst ease = (t, a, b)"),
 ("t < TB + 0.05) {","t < TB) {")])
ed('ep15_update.js',[("fx15(t, sh, U);","fx15(t, sh, U); fx15b(t, sh, U);"),("BPX.msg.visible = U.msg !== 0;","")])
ed('asm_ep15.py',[("rd('ep15_shots_v.js') + shl + '\\n' + rd('ep15_cuts_v.js') + tail","rd('ep15_shots_v.js') + rd('ep15_shots_v2.js') + shl + '\\n' + rd('ep15_cuts_v.js') + rd('ep15_cuts_v2.js') + tail")])
