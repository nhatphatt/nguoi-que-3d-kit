import os as _os; __P2__ = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/') + '/'
import io, shutil, os
p = __P2__ + 'chars3.js'
bk = __P2__ + 'chars3_v9.js'
if not os.path.exists(bk): shutil.copy(p, bk)
s = io.open(p, encoding='utf-8').read()
a = "    if (ek === 'wide') {\n      const w = blob(x, y, 50"
if "ek === 'none'" not in s:
    assert s.count(a) == 1, s.count(a)
    s = s.replace(a, "    if (ek === 'none') { /* mắt vẽ riêng (ếch…) */ } else if (ek === 'wide') {\n      const w = blob(x, y, 50")
    io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print("ek === 'none'" in io.open(p, encoding='utf-8').read())
