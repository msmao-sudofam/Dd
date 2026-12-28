# python profile-kit/plan.py   writes PLAN.md and the preview sheets (mock stickers in place), and checks both.
# Reel order changed? Edit DAYS here and the frame ids in stories.html, then run render.mjs stories and this.
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).parent; OUT = HERE / '../out/profile-kit'; URL = 'https://websiteclosers-playbook.vercel.app/#'
PB = lambda a, n: ('link', f'Free playbook, Part {n}', URL + a, 'PLAYBOOK')
REEL = lambda h: ('link', 'Watch the reel', "today's reel link", h)
# quiz: ('quiz', question, [options], index of the right one, why, highlight)
DAYS = [
 ('Mon Dec 28', [('d01-dec28-1-quiz', 'quiz', 'What do you say next?', ['Who designed it?', 'Calls last month?'], 1, 'Looks don\'t pay the owner. The call count shows what the site is missing.', 'OBJECTIONS'),
   ('d01-dec28-2-reel-w01', *REEL('START')), ('d01-dec28-3-playbook', *PB('site', 1))]),
 ('Tue Dec 29', [('d02-dec29-1-quiz', 'quiz', 'What do you say?', ['Sending a PDF now', 'More calls or less junk?'], 1, 'A PDF ends the chat. A question they can answer in one word keeps it going.', 'OBJECTIONS'),
   ('d02-dec29-2-reel-w02', *REEL('OBJECTIONS')), ('d02-dec29-3-lesson', 'none', 'OBJECTIONS')]),
 ('Wed Dec 30', [('d03-dec30-1-poll', 'poll', 'Your free evening?', ['Polish my portfolio', 'Message 5 owners'], None, '', 'not saved'),
   ('d03-dec30-2-reel-w05', *REEL('START')), ('d03-dec30-3-playbook', *PB('client', 7))]),
 ('Thu Dec 31', [('d04-dec31-1-quiz', 'quiz', 'What do you write back?', ['$2,500 flat', 'Ask what they need'], 1, 'Quote before you know the job and you\'re just a number to compare. Price goes on the call.', 'DMs'),
   ('d04-dec31-2-reel-w03', *REEL('PRICE')), ('d04-dec31-3-lesson', 'none', 'PRICE')]),
 ('Fri Jan 1', [('d05-jan01-1-question', 'question', 'What\'s in your way?', 'not saved'),
   ('d05-jan01-2-reel-w10', *REEL('START')), ('d05-jan01-3-playbook', *PB('niche', 6))]),
 ('Sat Jan 2', [('d06-jan02-1-quiz', 'quiz', 'Which one do you answer?', ['Message A', 'Message B'], 1, 'B is about their business and names one real problem. A could go to anyone.', 'DMs'),
   ('d06-jan02-2-reel-w04', *REEL('DMs')), ('d06-jan02-3-lesson', 'none', 'DMs')]),
 ('Sun Jan 3', [('d07-jan03-1-quiz', 'quiz', 'When do you offer it?', ['At handoff', '3 months later'], 0, 'They\'re happiest the day the site goes live. Three months later it feels like a new bill.', 'PRICE'),
   ('d07-jan03-2-reel-w12', *REEL('PRICE')), ('d07-jan03-3-playbook', *PB('offer', 5))]),
 ('Mon Jan 4', [('d08-jan04-1-quiz', 'quiz', 'Which site gets the call?', ['Site A', 'Site B'], 1, 'B says what they do, where, and how to call before you scroll.', 'START'),
   ('d08-jan04-2-reel-w54', *REEL('START')), ('d08-jan04-3-lesson', 'none', 'DMs')]),
 ('Tue Jan 5', [('d09-jan05-1-quiz', 'quiz', 'What do you say?', ['Let me explain', 'Compared to what?'], 1, 'Explaining sounds like defending. The question tells you what they\'re comparing you to.', 'OBJECTIONS'),
   ('d09-jan05-2-reel-w11', *REEL('OBJECTIONS')), ('d09-jan05-3-playbook', *PB('call', 3))]),
 ('Wed Jan 6', [('d10-jan06-1-quiz', 'quiz', 'Who do you pitch first?', ['Dentists', 'Restaurants'], 1, 'When two niches tie, pick the world you already know. You talk like an insider.', 'START'),
   ('d10-jan06-2-reel-w08', *REEL('START')), ('d10-jan06-3-lesson', 'none', 'START')]),
 ('Thu Jan 7', [('d11-jan07-1-quiz', 'quiz', 'How many jobs pay it off?', ['3 jobs', '5 jobs', '9 jobs'], 1, '$4,000 divided by $900 is 4.4, so the fifth job covers it.', 'PRICE'),
   ('d11-jan07-2-reel-w07', *REEL('PRICE')), ('d11-jan07-3-playbook', *PB('price', 4))]),
 ('Fri Jan 8', [('d12-jan08-1-poll', 'poll', 'Worst feedback?', ['Make it pop', 'Make the logo bigger'], None, '', 'not saved'),
   ('d12-jan08-2-reel-w15', *REEL('START')), ('d12-jan08-3-lesson', 'none', 'OBJECTIONS')]),
 ('Sat Jan 9', [('d13-jan09-1-quiz', 'quiz', 'When do you follow up?', ['Same day', 'Day 3', 'Next month'], 1, 'Same day feels pushy and next month is a cold start. Go day 3, 7, 14, 21, then stop.', 'DMs'),
   ('d13-jan09-2-reel-w06', *REEL('DMs')), ('d13-jan09-3-playbook', *PB('dm', 2))]),
 ('Sun Jan 10', [('d14-jan10-1-quiz', 'quiz', 'Which can you promise?', ['Page 1 of Google', 'Live in 14 days'], 1, 'You control your own deadline. Nobody controls Google.', 'START'),
   ('d14-jan10-2-reel-w26', *REEL('START'))]),
]
BIOS = ["You can build the site. Learn how to sell it.\nCold DMs, sales calls, pricing for local business websites.\nFree playbook, no signup",
        "How to sell websites to local businesses.\nWhat to charge, what to message, what to say on the call.\nFree 7-part playbook below",
        "For web designers who'd rather build than sell.\nThe DM, the call, the price, the \"we don't need a website.\"\nFree playbook below"]
NAME = 'Sell Websites to Local Businesses'

assert all(len(b) <= 150 for b in BIOS) and len(NAME) <= 63
used = [f[0] for _, fs in DAYS for f in fs]
assert sorted(used) == sorted(p.stem for p in (OUT / 'stories').glob('*.jpg')), 'PLAN and stories folder differ'
for f in (f for _, fs in DAYS for f in fs if f[1] in ('quiz', 'poll')):
    assert len(f[2]) <= 45 and all(len(o) <= 24 for o in f[3]), f
for d, n, size in (('covers', 5, (1080, 1920)), ('pins', 15, (1080, 1350)), ('stories', 41, (1080, 1920))):
    ims = list((OUT / d).glob('*.jpg')); assert len(ims) == n and all(Image.open(i).size == size for i in ims), d

def row(f):
    k = f[1]
    if k == 'none': return 'No sticker', f[2]
    if k == 'question': return f'**Question** sticker: "{f[2]}"', f[3]
    if k == 'link': return (f'**Link** sticker. Text: "{f[2]}". Link: ' + (f'`{f[3]}`' if 'http' in f[3] else f[3])), f[4]
    o = ' / '.join(f'"{x}"' + (' **(correct)**' if i == f[4] else '') for i, x in enumerate(f[3]))
    return f'**{k.title()}** sticker: "{f[2]}" Options: {o}' + (f'<br>Why: {f[5]}' if f[5] else ''), f[6]
days = ''.join(f'\n### {d}\n\n| # | Frame | Sticker | Save to |\n|---|---|---|---|\n' + ''.join(f'| {i} | `{f[0]}.jpg` | {row(f)[0]} | {row(f)[1]} |\n' for i, f in enumerate(fs, 1)) for d, fs in DAYS)
bios = ''.join(f'\n**{"ABC"[i]}** ({len(b)} characters){" - my pick" if i == 0 else ""}\n\n```\n{b}\n```\n' for i, b in enumerate(BIOS))
tpl = (HERE / 'PLAN.template.md').read_text(encoding='utf-8')
text = tpl.replace('{{DAYS}}', days).replace('{{BIOS}}', bios).replace('{{NAME}}', NAME).replace('{{NAMELEN}}', str(len(NAME)))
assert '\u2014' not in text
(HERE / 'PLAN.md').write_text(text, encoding='utf-8')

F = lambda s: ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', s)
def mock(f):
    im = Image.open(OUT / 'stories' / (f[0] + '.jpg')).convert('RGB'); d = ImageDraw.Draw(im); k = f[1]; c = lambda y, s, z, col: d.text((540, y), s, font=F(z), fill=col, anchor='mm')
    if k == 'link': d.rounded_rectangle((240, 1390, 840, 1500), 26, 'white'); c(1445, f[2], 46, '#3D3BF3')
    if k in ('quiz', 'poll', 'question'):
        opts = f[3] if k != 'question' else ['Type something...']; h = 130 + 118 * len(opts) + 20; y = 1245 - h // 2
        d.rounded_rectangle((210, y, 870, y + h), 40, 'white', '#D5D7E0', 3); c(y + 65, f[2], 46, '#10131C')
        for i, o in enumerate(opts):
            t = y + 130 + 118 * i; ok = k == 'quiz' and i == f[4]; d.rounded_rectangle((250, t, 830, t + 98), 49, '#22A06B' if ok else '#ECEDF1'); c(t + 49, o, 42, 'white' if ok else '#10131C')
    return im.resize((270, 480), 1)
for w in (0, 7):
    S = Image.new('RGB', (7 * 290 + 10, 3 * 492 + 10), '#777')
    for i, (_, fs) in enumerate(DAYS[w:w + 7]):
        for j, f in enumerate(fs): S.paste(mock(f), (10 + i * 290, 10 + j * 492))
    S.save(OUT / f'preview-stories-week{1 + w // 7}.jpg', quality=88)
print('PLAN.md ok,', len(used), 'frames, bios', [len(b) for b in BIOS], 'name', len(NAME))
