#!/usr/bin/env python3
"""Build ../data.json from an ipstory database.

    uv tool install ipstory && ipstory update      # github.com/trypsynth/ipstory
    python3 extract.py ~/.local/share/ipstory/ipstory.db

Each chapter picks some address space, cuts it into "atoms" (ranges no transfer
ever splits), and follows every atom from holder to holder. Atoms that passed
through the same hands are then merged into one path. A path is one ribbon in
the diagram, so what goes into a node always equals what comes out or stays.

Only the aggregated paths below are shipped, not the registries' files.
"""
import bisect
import collections
import ipaddress
import json
import pathlib
import re
import sqlite3
import sys

db = sqlite3.connect(sys.argv[1])
Transfer = collections.namedtuple("Transfer", "id lo hi date src dst type")


def load(where):
    return [Transfer(*r) for r in db.execute(f"""
        SELECT t.id, range_start, range_end, date, coalesce(s.label, ''), coalesce(d.label, ''), type
        FROM transfers t LEFT JOIN orgs s ON s.id = src_org LEFT JOIN orgs d ON d.id = dst_org
        WHERE {where} ORDER BY coalesce(timestamp, date), t.id""")]


V4, ASN = load("family = 4"), load("family NOT IN (4, 6)")

# Registry spelling -> the name on the diagram. Anything not listed is only
# stripped of its legal suffix. Merging two names here is a claim that they are
# one organisation, so keep it to spellings and obvious affiliates.
NAMES = {
    r"^Oak Point Partners": "Oak Point Partners",
    r"^SKYMALL": "SkyMall", r"^Enron": "Enron Gas Services", r"^Borders, Inc": "Borders",
    r"^The Musicland": "Musicland (Sam Goody)", r"^Krause's": "Krause's Sofa Factory",
    r"^Hills Department": "Hills Department Stores", r"^Mervyn": "Mervyn's",
    r"^Toys \"R\"": "Toys “R” Us", r"^Wayne Services": "Wayne Services Legacy",
    r"^Transform SR": "Transform SR", r"^SpaceX|^Space Exploration": "SpaceX",
    r"^The University of Texas - Pan": "UT Pan American", r"^University of Texas Rio": "UT Rio Grande Valley",
    r"^Virgin America": "Virgin America", r"^Sabre GLBL": "Sabre", r"^Reliance Jio": "Reliance Jio",
    r"^China Internet Network Information Center/WESTCLOUD": "Westcloud (AWS China)",
    r"^China Internet Network Information Center/ALISOFT|^Alibaba": "Alibaba",
    r"^22-3791112": "“22-3791112”", r"^D(igital|IGITAL) ?O(cean|CEAN)": "DigitalOcean",
    r"^Japan Network Information Center/nttdocomo": "NTT Docomo",
    r"^Japan Network Information Center/infosphere": "NTT PC (Japan)",
    r"^Japan Network Information Center/so-net": "So-net (Japan)",
    r"^Japan Network Information Center/GLBBADM": "GLBB (Japan)",
    r"^U\.?S\.? Marshals|^DOJ-USMS": "US Marshals Service", r"^Micfo": "Micfo",
    r"^OpenAI|^OPENAI": "OpenAI", r"^CoreWeave": "CoreWeave", r"^Anthropic": "Anthropic",
    r"^X\.AI": "xAI", r"^Nebius": "Nebius", r"^Crusoe|^CRUSOE": "Crusoe", r"^Mistral": "Mistral",
    r"^Hugging": "Hugging Face", r"^Together Computer": "Together AI", r"^Groq": "Groq", r"^Nscale": "Nscale",
    r"^The Prudential Ins": "Prudential Insurance", r"^NCR (Corp|Voyix)": "NCR (cash registers)",
    r"^General Dynamics Ord": "General Dynamics", r"^AT&T": "AT&T",
    r"^Hewlett-Packard Comp": "Hewlett-Packard", r"^HEWLETT PACKARD ENT": "HP Enterprise",
    r"^DXC|^Enterprise Services Latin": "DXC",   # one ARIN registrant (ESLAC), renamed around January 2021
    r"^HP Inc": "HP Inc",
    r"^OVH": "OVH", r"^Charter Comm": "Charter", r"^MCI Comm|^Verizon": "Verizon",
    r"^SoftLayer|^IBM": "IBM", r"^AOL|^Historic AOL": "AOL", r"^CompuServe": "CompuServe",
    r"^Oath|^Yahoo(?! Japan)": "Oath / Yahoo", r"^Arthur Andersen": "Arthur Andersen", r"^RADIOSHACK|^RadioShack": "RadioShack",
    r"^Eastman Kodak": "Kodak", r"^Kodak Alaris": "Kodak Alaris", r"^MF Global": "MF Global", r"^Tesla(,| Motors)": "Tesla",
    r"^The First Church": "First Church of Christ, Scientist", r"^Egghead": "Egghead Software",
    r"^The Ritz": "Ritz Hotel Casino", r"^Garmin": "Garmin", r"^Polaroid|^PLR IP": "Polaroid",
    r"^MTS,? Inc": "MTS Inc", r"^J\. ?C\. ?Penney|^JCPenney": "JCPenney", r"^Circuit City": "Circuit City", r"^Sematech": "Sematech", r"^H\.H\. Gregg": "H.H. Gregg", r"^Hastings Ent": "Hastings Entertainment",
    r"^THE NIELSEN": "Nielsen", r"^Macro Computer": "Macro Computer Solutions",
    r"^Cohesive Network": "Cohesive Network Systems", r"^Allegheny Health Education": "Allegheny Health (AHERF)",
    r"^ION Geo": "ION Geophysical", r"^Bowater": "Bowater Papers", r"^Chubb Sec": "Chubb Security Systems",
    r"^RCC Cons": "RCC Consultants", r"^Interphase": "Interphase", r"^TIME dotNet": "TIME dotCom (Malaysia)",
    r"^LEVEL ?3|^Level 3": "Level 3", r"^Tencent": "Tencent", r"^CABLE ONE": "Cable One",
    r"^Volterra": "Volterra", r"^Sears Tech": "Sears Technology", r"^Sears, Roe": "Sears, Roebuck",
    r"^Office of the KENT": "Kent Police (UK)", r"^The Constant": "Vultr",
    r"^Eli Lilly": "Eli Lilly", r"^TMTG": "Trump Media & Technology Group",
}
# Names met only in the later chapters.
NAMES.update({
    r"^Mobile Communication Company of Iran": "Mobile Communication Co. of Iran",
    r"^GOSTARESH-E-ERTEBATAT-E MABNA": "Mabna", r"^Mobin Net": "Mobin Net", r"^Asiatech": "Asiatech",
    r"^Pars Online": "Pars Online", r"^Aria Shatel": "Aria Shatel", r"^Rayaneh Danesh Golestan": "Rayaneh Danesh Golestan",
    r"^Parsan Lin": "Parsan Lin", r"^Neda Gostar Saba": "Neda Gostar Saba", r"^Bozorg Net": "Bozorg Net-e Aria",
    r"^Asr-e Enteghal": "Asr-e Enteghal-e Dadeha", r"^Respina": "Respina", r"^Laser Company": "Laser",
    r"^SALAR LLC": "Salar FZE", r"^GOLD IP": "Gold IP (Dubai)", r"^DIAMOND IP": "Diamond IP Brokers (Dubai)",
    r"^IP Master Group": "IP Master Group (UAE)", r"^Hetzner": "Hetzner", r"^Styrelsen for it": "Styrelsen for IT og Læring (Denmark)",
    r"^ISP-Service": "ISP-Service", r"^DBD Deutsche Breitband": "DBD Deutsche Breitband", r"^ZeXoTeK": "ZeXoTeK",
    r"^EUROLAN": "Eurolan Solutions", r"^NETSERV CONSULT": "Netserv Consult", r"^Jump Management": "Jump Management",
    r"^Jump Internet": "Jump Internet Services", r"^OPTICNET": "Opticnet-Serv", r"(?i)^S\.?C\.? GVM|^GVM Sistem": "GVM Sistem 2003",
    r"(?i)^ipv4 management": "IPv4 Management", r"^BANDA ANCHA": "Banda Ancha", r"^ONLINE MARKETING GROUP": "Online Marketing Group",
    r"^AFROOZ": "Afrooz Etela Resan",
    r"(?i)^PQ HOSTING PLUS": "PQ Hosting Plus", r"(?i)^PQ HOSTING|^WEISS HOSTING": "PQ Hosting, now Weiss Hosting",
    r"(?i)^STARK INDUSTRIES": "Stark Industries Solutions", r"^Netassist": "Netassist", r"^DGTL": "DGTL",
    r"^Santrex": "Santrex", r"(?i)^Host ?Sailor": "HostSailor", r"^NForce": "NForce Entertainment", r"(?i)^UAB Duomenu": "Duomenu Centras",
    r"(?i)^Zyztm": "Zyztm Research Division 10", r"^Legaco": "Legaco Networks", r"^Tibanne": "Tibanne",
    r"^Vietnam Internet": "VNNIC (Vietnam)", r"^GMO-Z": "GMO-Z.com",
    r"(?i)^V\.?TAL": "V.tal", r"^Globenet Cabos": "GlobeNet", r"^Byteplus": "BytePlus", r"^Hostinger": "Hostinger",
    r"^DingFeng XinHui": "DingFeng XinHui (Hong Kong)", r"^UAB code200": "code200", r"^Wireless Ltd": "Wireless Ltd",
    r"^CTCSCI": "CTCSCI Tech", r"^Triathlon Trading": "Triathlon Trading",
    r"^APIDTT": "APIDT", r"^ACEVILLE": "Aceville", r"sinnet$": "Sinnet (AWS China)", r"NHNJAPAN$": "NHN Japan",
    r"(?i)KYIVSKI TELEKOMUNIKATSIYNI": "Volia", r'DATAGROUP"': "Datagroup", r"^Cifrovye Dispetcherskie": "Cifrovye Dispetcherskie Sistemy",
    r"^Donbass Electronic": "Donbass Electronic Communications", r"^Lugansky Merezhy": "Lugansky Merezhy", r"^PP SKS-LUGAN": "SKS-Lugan",
    r"Byte-SD": "Byte-SD", r"^MariupolTech": "MariupolTechSvyaz", r"^TRINITY TELECOM": "Trinity Telecom", r"^Trinity Ltd": "Trinity Ltd",
    r"^ENERGO-TELECOM": "Energo-Telecom", r"^TRK Metro": "TRK Metro", r"^Kompeatelecom": "Kompeatelecom",
    r"^Telecommunication Systems LLC": "Telecommunication Systems", r"^Palestine Telecom": "Paltel (Palestine)", r"^T-2, d": "T-2 (Slovenia)",
})

SUFFIX = re.compile(r"[,.]?\s*\b(Inc|LLC|L\.L\.C|Ltd|Limited|Corp|Corporation|Company|Co|LP|LLP|PBC|UAB|S\.?A|SAS|GmbH|B\.V|AG)\b\.?\s*$", re.I)


# People are never named. A registry name that is a person is shipped as PERSON,
# in every chapter and in the lists behind the "Other" nodes. PEOPLE_RE catches
# sole traders; PEOPLE lists, exactly as the registry spells them, people the
# regex cannot recognise. "X trading as Y" is left alone when X is itself a company.
PERSON = "A private individual"
PEOPLE_RE = re.compile(r"\bsole prop|\btrading as\b|\bt/a\b|\beenmanszaak\b|\bP\.?E\.?$|\bprivate entrepreneur\b|\bFOP\b", re.I)
PEOPLE = {"T.P. Koeman", "Parvez Mahmud", "Yury Vladimirovich Nekulitsy", "Sergey Kus", "Nikita Sergienko",
          "Kutumova Elena Vladimyrovna", "Arnautov Anton Arturovich", "Al Sahrior Suman", "Mohammad Boroumandfar", "Cheuk Wang Wu"}
COMPANY_FIRST = re.compile(r"\b(LLC|Ltd|Limited|Inc|Corp|GmbH|B\.?V|S\.?A\.?S?|S\.?r\.?l|A/S|AB|AS|Oy|PLC|Pty|University|Council)\b\.?[^,]*?,?\s*(trading as|t/a)\b", re.I)
people = set(PEOPLE)      # the same names after tidying, filled in as they are met


def is_person(name):
    return name in PEOPLE or bool(PEOPLE_RE.search(name) and not COMPANY_FIRST.search(name))


def hide(name):
    """Applied to every name on its way out, after holders have been told apart."""
    if name is None:
        return None
    who, dot, rest = name.partition(" · ")
    return PERSON + dot + rest if who in people else name


def tidy(name):
    for pattern, short in NAMES.items():
        if re.search(pattern, name):
            return short
    name = re.sub(r"^(Japan|China Internet|Indonesia) Network Information Center/", "", name)
    for _ in range(3):
        name = SUFFIX.sub("", name).strip(" ,.")
    return name


NICE = {}
def nice(name):
    if name not in NICE:
        NICE[name] = tidy(name)
        if is_person(name):
            people.add(NICE[name])
    return NICE[name]


def cidrs(lo, hi):
    return [str(n) for n in ipaddress.summarize_address_range(ipaddress.IPv4Address(lo), ipaddress.IPv4Address(hi))]


def walk(space, transfers=V4, first=None):
    """[(lo, hi, holders, dates, gaps)] for every atom inside `space`, a list of (lo, hi)."""
    space = sorted(set(space))
    lo, hi = min(a for a, _ in space), max(b for _, b in space)
    near = [t for t in transfers if t.lo <= hi and t.hi >= lo and any(t.lo <= b and t.hi >= a for a, b in space)]
    cuts = sorted({p for t in near for p in (t.lo, t.hi + 1)} | {p for a, b in space for p in (a, b + 1)})
    out = []
    for a, b in zip(cuts, cuts[1:]):
        b -= 1
        if not any(x <= a and b <= y for x, y in space):
            continue
        holders, dates, gaps = [], [], []
        for t in near:
            if not (t.lo <= a and b <= t.hi):
                continue
            src, dst = nice(t.src), nice(t.dst)
            if not holders:
                if first and not re.search(first, src):
                    continue
                holders = [src]
            if dst == holders[-1]:
                continue              # renamed, re-reported, or moved between affiliates
            if src and src != holders[-1]:   # the log skipped a step
                holders.append(src); dates.append(None); gaps.append(len(holders) - 1)
                if dst == src:
                    continue
            holders.append(dst); dates.append(t.date)
        out.append((a, b, holders, dates, gaps))
    return out


def merge(atoms, fold=None, keep=None, squash=False, count=lambda a, b: b - a + 1, name=cidrs):
    """Atoms -> paths. fold(name, column, holders) may rename a holder into a bucket."""
    paths = {}
    for a, b, holders, dates, gaps in atoms:
        holders = [hide(h) for h in holders]
        if keep:
            holders, dates = holders[:keep], dates[:keep - 1]
            gaps = [g for g in gaps if g < keep]
        shown = tuple(fold(h, i, holders) if fold else h for i, h in enumerate(holders))
        if squash:                    # bucket > bucket says nothing, so show it once
            stay = [i for i in range(len(shown)) if i == 0 or shown[i] != shown[i - 1]]
            shown, holders, dates = tuple(shown[i] for i in stay), [holders[i] for i in stay], [dates[i - 1] for i in stay[1:]]
            gaps = [stay.index(g) for g in gaps if g in stay]
        p = paths.setdefault((shown, tuple(gaps)), dict(v=0, blocks=[], dates=[[] for _ in dates], real=collections.defaultdict(set)))
        p["v"] += count(a, b)
        p["blocks"].append((a, b))
        for bucket, d in zip(p["dates"], dates):
            if d:
                bucket.append(d)
        for i, (s, h) in enumerate(zip(shown, holders)):
            if s != h:
                p["real"][i].add(h)
    out = []
    for (shown, gaps), p in paths.items():
        joined = []
        for a, b in sorted(p["blocks"]):
            if joined and joined[-1][1] + 1 == a:
                joined[-1][1] = b
            else:
                joined.append([a, b])
        blocks = [c for a, b in joined for c in name(a, b)]
        row = dict(h=list(shown), v=p["v"], d=[[min(d), max(d)] if d else None for d in p["dates"]],
                   b=blocks[:12], n=len(blocks))
        if gaps:
            row["gap"] = list(gaps)
        if p["real"]:
            row["real"] = {i: sorted(names) for i, names in p["real"].items()}
        out.append(row)
    return sorted(out, key=lambda r: -r["v"])


def bucket(names, label):
    names = set(names)
    return lambda h: h if h in names else label


def received(pattern, transfers=V4, side="dst"):
    return [t for t in transfers if re.search(pattern, getattr(t, side)) and nice(t.src) != nice(t.dst)]


chapters = {}

# 1. Everyone named in the post ------------------------------------------------
cast = r'^(Enron Gas|SKYMALL|Borders, Inc|Montgomery Ward|The Musicland|Hills Dep|Krause|Toys "R"|Sears Tech|Sears, Roe|Sears Hold|Kmart Fash|US Airways|American Airlines|Virgin America|The University of Texas - Pan)'
chapters["post"] = merge(walk([(t.lo, t.hi) for t in received(cast, side="src")]))

# 2. Everything Oak Point touched ----------------------------------------------
opp_in = received(r"^Oak Point Partners")
opp_out = received(r"^Oak Point Partners", side="src")
opp = []
for a, b, holders, dates, gaps in walk([(t.lo, t.hi) for t in opp_in + opp_out]):
    at = holders.index("Oak Point Partners")
    if at == 0:
        opp.append((a, b, ["Not in the log"] + holders, [None] + dates, []))
    else:
        opp.append((a, b, holders[at - 1:], dates[at - 1:], []))
was = {"Not in the log", "SkyMall", "Enron Gas Services", "Borders", "Montgomery Ward", "Musicland (Sam Goody)", "Hills Department Stores",
       "Krause's Sofa Factory", "Mervyn's", "Duracell", "H.H. Gregg", "Gander Mountain", "Hastings Entertainment",
       "ION Geophysical", "Interphase", "Chubb Security Systems", "RCC Consultants", "Macro Computer Solutions",
       "Cohesive Network Systems", "Allegheny Health (AHERF)", "Anchorage Daily News", "Montana Power", "MTS Inc"}
now = {"Amazon", "SpaceX", "Reliance Jio", "DigitalOcean", "NTT Docomo", "TIME dotCom (Malaysia)", "MongoDB", "Nielsen", "Afilias Canada",
       "Hopper", "Neocities", "Billy Graham Evangelistic Association", "Micfo", "Oriental Trading", "TicketNetwork",
       "“22-3791112”", "Machine Zone", "Intuit", "Lambda", "Southern Ute Indian Tribe", "Messiah University", "ZeroTier", "Vodafone Group Services", "Barracuda Networks"}
chapters["oakpoint"] = merge(opp, keep=3, fold=lambda h, i, hs: h if i == 1 else
                             (bucket(was, "Other companies")(h) if i == 0 else bucket(now, "Other recipients")(h)))

# 3. Micfo ---------------------------------------------------------------------
fronts = {"Telentia", "Virtuzo", "OppoBox", "Contina", "Univera Network", "Border Technology", "Fiber Galaxy",
          "Queen Systems", "Fairway Network", "Roya Hosting"}
mic = []
for a, b, holders, dates, gaps in walk([(t.lo, t.hi) for t in received(r"^Micfo") + received(r"^Micfo", side="src")]):
    at = holders.index("Micfo")
    if at == 0:
        holders, dates, at = [None] + holders, [None] + dates, 1   # Micfo is the first holder on record
    elif at > 1:
        holders, dates = holders[at - 1:], dates[at - 1:]
    if "US Marshals Service" in holders or "NTT PC (Japan)" in holders:
        mic.append((a, b, holders, dates, []))
buyers = {"xAI", "PhoenixNAP", "Core IP Solutions", "Nimbus", "Velocity Network", "Namecheap", "GLBB (Japan)", "RCS Technologies FZE",
          "HostRoyale Technologies Pvt", "Krixe Pte", "Parsun Network Solutions PTY", "Athenahealth", "City Of Lancaster",
          "Academy Sports + Outdoors", "Stellar Technologies"}
def micfold(h, i, hs):
    if i == 0:
        return h if h is None or h in fronts or h in ("Oak Point Partners", "National Radio Astronomy Observatory") else "Received from others"
    return h if i < 3 else bucket(buyers, "Other recipients")(h)
chapters["micfo"] = merge(mic, keep=4, fold=micfold)

# 4. The /8 club ---------------------------------------------------------------
CLUB = {3: "General Electric", 9: "IBM", 13: "Xerox", 15: "Hewlett-Packard", 16: "HP, via DEC", 18: "MIT", 20: "Computer Sciences Corp",
        34: "Halliburton", 35: "Merit Network", 40: "Eli Lilly", 44: "Ham radio operators", 47: "Nortel (Bell-Northern)",
        48: "Prudential Insurance", 52: "DuPont", 54: "Merck", 56: "US Postal Service"}
big = {"Amazon", "Microsoft", "Google", "HP Inc", "HP Enterprise", "Verizon", "Charter", "Alibaba", "CoreWeave", "SpaceX", "OpenAI", "IBM", "Oracle", "Oracle Corporation", "DXC"}
club = []
for octet, who in CLUB.items():
    lo = octet << 24
    for a, b, holders, dates, _ in walk([(lo, lo + 2**24 - 1)]):
        last = holders[-1] if len(holders) > 1 else "No transfer on record"   # re-registering to yourself is not a transfer
        club.append((a, b, [f"{who} · {octet}/8", last], [next((d for d in reversed(dates) if d), None)], []))
chapters["club"] = merge(club, fold=lambda h, i, hs: h if i == 0 or h == "No transfer on record" else bucket(big, "Everyone else")(h))

# 5. Where the AI companies' addresses came from --------------------------------
labs = r"^(OpenAI|CoreWeave, Inc|CoreWeave UK|Anthropic|X\.AI|Lambda$|Nebius|Crusoe|CRUSOE|Mistral AI|Hugging Face|Together Computer|Groq, Inc|Nscale)"
ai = [(t.lo, t.hi, [nice(t.src), nice(t.dst)], [t.date], []) for t in received(labs) if t.type != "MERGER_ACQUISITION"]
odd = {"Prudential Insurance", "NCR (cash registers)", "General Dynamics", "Pizza Hut", "US Marshals Service", "Palm Beach Atlantic University",
       "Seattle University", "Wilkes University", "AT&T", "Oak Point Partners", "RELX", "Two Degrees Mobile", "ACN Communication Services",
       "TDC Holding A/S", "UNFI", "VTX Services", "Sprint", "Des Moines Area Community College"}
chapters["ai"] = merge(ai, fold=lambda h, i, hs: h if i else bucket(odd, "Other companies")(h))

# 6. The HP blocks that kept coming back ----------------------------------------
pong = walk([(t.lo, t.hi) for t in received(r"^Enterprise Services Latin")])
pong = [p for p in pong if p[2][0] == "Hewlett-Packard" and p[1] - p[0] + 1 >= 65536]
chapters["pingpong"] = merge(pong)

# 7. Other famous names ----------------------------------------------------------
brands = r"^(CompuServe|RADIOSHACK|RadioShack|PLR IP|Arthur Andersen|Egghead|Circuit City|JCPenney|Mattel|Eastman Kodak|Kodak Alaris|MF Global|The First Church|The Ritz Hotel|Office of the KENT)"
brands_first = r"^(CompuServe|RadioShack|Polaroid|Arthur|Egghead|Circuit|JCPenney|Mattel|Kodak|MF Global|First Church|Ritz|Kent)"
shown = {"Kodak Alaris", "Amazon", "Oracle Corporation", "Oracle", "Microsoft", "Tesla", "Garmin", "Oath / Yahoo", "PacketHub", "Rackspace Hosting", "Charter",
         "Cerner", "Tencent", "Cable One", "So-net (Japan)", "Hotwire Communications", "M1 Connect Pte", "Indianola Municipal Utilities"}
fam = []
for a, b, holders, dates, gaps in walk([(t.lo, t.hi) for t in received(brands, side="src")], first=brands_first):
    fam.append((a, b, holders, dates, gaps))
chapters["brands"] = merge([p for p in fam if len(p[2]) > 1], fold=lambda h, i, hs: h if i == 0 else bucket(shown, "Dozens of smaller names")(h), squash=True)

# 8. Three-digit AS numbers -------------------------------------------------------
private = r"Sole Prop|trading as|^ARIN-|Parsa"     # individuals and bare handles stay out
low = {t.lo for t in ASN if t.lo == t.hi and t.lo < 1000 and t.type == "RESOURCE_TRANSFER"
       and nice(t.src) != nice(t.dst) and not any(re.search(private, n) for n in (t.src, t.dst))}
low -= {t.lo for t in ASN if t.lo == t.hi and t.lo in low and any(re.search(private, n) for n in (t.src, t.dst))}
nums = []
for n in sorted(low):
    for a, b, holders, dates, gaps in walk([(n, n)], [t for t in ASN if t.lo <= n <= t.hi]):
        nums.append((a, b, [f"{holders[0]} · AS{n}"] + holders[1:], dates, gaps))
chapters["asn"] = merge(nums, name=lambda a, b: [f"AS{a}"])

def sent(pattern):
    return [t for t in V4 if re.search(pattern, t.src) and nice(t.src) != nice(t.dst)]


def got(pattern):
    return [t for t in V4 if re.search(pattern, t.dst) and nice(t.src) != nice(t.dst)]


def span(transfers):
    return [(t.lo, t.hi) for t in transfers]


def nets(*blocks):
    return [(int(n[0]), int(n[-1])) for n in map(ipaddress.ip_network, blocks)]


# 9. Iran, in: one mobile operator assembled from other holders' addresses -------
MCI = "Mobile Communication Co. of Iran"
mci = []
for a, b, holders, dates, gaps in walk(span(got(r"^Mobile Communication Company of Iran"))):
    at = holders.index(MCI)
    h, d = holders[:at + 1], dates[:at]
    if len(h) == 2:
        h, d = [None] + h, [None] + d
    mci.append((a, b, h[-3:], d[-2:], []))
chapters["mci"] = merge(mci)

# 10. Iran, out: what Iranian providers passed to Germany and the Emirates --------
IRAN = {"Aria Shatel", "Pars Online", "Rayaneh Danesh Golestan", "Mabna", "Asiatech", "Parsan Lin", "Neda Gostar Saba",
        "Bozorg Net-e Aria", "Asr-e Enteghal-e Dadeha", "Respina"}
iran_re = r"^(Aria Shatel|Pars Online|Rayaneh Danesh Golestan|GOSTARESH-E-ERTEBATAT-E MABNA|Asiatech|Parsan Lin|Neda Gostar Saba|Bozorg Net|Asr-e Enteghal|Respina)"
buyers_re = r"^(Hetzner|GOLD IP|DIAMOND IP|IP Master)"
(back,) = nets("151.238.0.0/15")      # logged to Gold IP in 2024, registered to Aria Shatel again since January 2025
ir = []
for a, b, holders, dates, gaps in walk(span([t for t in sent(iran_re) if re.search(buyers_re, t.dst)])):
    if back[0] <= a and b <= back[1]:
        continue
    first = next(i for i, h in enumerate(holders) if h in IRAN)
    last = max(i for i, h in enumerate(holders) if h in IRAN)   # two blocks were logged to Gold IP, then from the seller to Hetzner
    ir.append((a, b, [holders[first - 1] if first else None, holders[last], holders[last + 1]],
               [dates[first - 1] if first else None, dates[last]], []))
chapters["iranout"] = merge(ir)

# 11. The pool a Moldovan host collected, and the label it carries now --------
# The last step is not a transfer. It is read from the RIPE Database (fiod-seized.json).
fiod = json.loads((pathlib.Path(__file__).resolve().parent / "fiod-seized.json").read_text())
seized = nets(*fiod["blocks"])
edges = sorted({p for lo, hi in seized for p in (lo, hi + 1)})
POOL = {"PQ Hosting, now Weiss Hosting", "PQ Hosting Plus"}      # one company renamed in 2023, and a second with a similar name
sz = []
for a, b, holders, dates, gaps in walk(span(got(r"(?i)^(PQ HOSTING|WEISS HOSTING)"))):
    at = max(i for i, h in enumerate(holders) if h in POOL)
    pieces = [a] + [c for c in edges if a < c <= b] + [b + 1]
    for lo, nxt in zip(pieces, pieces[1:]):
        hi = nxt - 1
        marked = any(x <= lo and hi <= y for x, y in seized)
        end = holders[at + 1] if at + 1 < len(holders) else "Labelled seized by Dutch investigators" if marked else "No label"
        sz.append((lo, hi, [holders[at - 1], holders[at], end], [dates[at - 1], dates[at] if at < len(dates) else None],
                   [2] if at + 1 == len(holders) else []))      # drawn faint: this step is not a transfer
named = {"Netassist", "Computer Technologies Institute", "Get-Net", "Stark Industries Solutions", "Start Telecom", "Sky Telecom", "Tochka Opory"}
chapters["seized"] = merge(sz, fold=lambda h, i, hs: h if i else bucket(named, "Other networks")(h))

# 12. The block that only said it was in North Korea -------------------------------
chapters["nk"] = merge(walk(nets("172.97.80.0/20")))

# 13. Hosts with a past --------------------------------------------------------------
past = walk(span(sent(r"^Santrex")), first=r"^Santrex")
past += walk(nets("91.209.12.0/24", "185.35.136.0/22", "185.103.72.0/22"))      # the three CyberBunker blocks
past += walk(span(got(r"^Tibanne")), first=r"^Tibanne")
chapters["past"] = merge(past)

# 14. Ukraine --------------------------------------------------------------------------
ua_re = r"(?i)KYIVSKI TELEKOMUNIKATSIYNI|^Cifrovye Dispetcherskie|^Donbass Electronic|^Lugansky Merezhy|^PP SKS-LUGAN|Byte-SD|^MariupolTech"
ua_first = r"^(Volia|Cifrovye|Donbass Electronic|Lugansky|SKS-Lugan|Byte-SD|MariupolTech)"
ua_named = {"Amazon", "Datagroup", "Trinity Telecom", "Energo-Telecom", "Telecommunication Systems", "TRK Metro", "Kompeatelecom", "Trinity Ltd",
            "Dovecom", "Paltel (Palestine)", "Yandex.Cloud", "T-2 (Slovenia)"}
ua = [p for p in walk(span(sent(ua_re)), first=ua_first) if len(p[2]) > 1]
chapters["ukraine"] = merge(ua, fold=lambda h, i, hs: h if i == 0 else bucket(ua_named, "Other recipients")(h), squash=True)

# 15. Brazil ----------------------------------------------------------------------------
br = [(a, b, holders[:3], dates[:2], []) for a, b, holders, dates, gaps in walk(span(got(r"^Globenet Cabos")))]
br_named = {"Google", "Hostinger", "DingFeng XinHui (Hong Kong)", "BytePlus", "Ace Data Centers II", "Triathlon Trading", "SpaceX", "Wireless Ltd",
            "CTCSCI Tech", "Cogeco Connexion", "PacketHub", "code200", "Jazzworld Pakistan", "Bharti Airtel", "Oracle", "DigitalOcean", "Fortinet"}
chapters["brazil"] = merge(br, fold=lambda h, i, hs: h if i < 2 else bucket(br_named, "Other recipients")(h))

# 16. 43/8 --------------------------------------------------------------------------------
chapters["apidt"] = merge(walk(span(sent(r"^APIDTT")), first=r"^APIDT"))

# 17. Romania: where five exporters' addresses are registered today ---------------------
# The second column is not a holder. It is the country in the registries' current files.
LANDS = {"SA": "Saudi Arabia", "IR": "Iran", "RO": "Romania", "MD": "Moldova", "ES": "Spain", "GB": "United Kingdom", "NL": "Netherlands",
         "IT": "Italy", "US": "United States", "AE": "United Arab Emirates", "SY": "Syria"}
current = db.execute("SELECT range_start, range_end, country FROM delegations WHERE layer = 'current' AND family = 4 ORDER BY 1").fetchall()
starts = [row[0] for row in current]
ro_re = r"(?i)^(jump management|jump internet services|ipv4 management|S\.?C\.? GVM SISTEM|GVM Sistem|NETSERV CONSULT)"
ro = collections.defaultdict(lambda: dict(v=0, dates=[], blocks=0))
for t in V4:
    if not re.search(ro_re, t.src) or re.search(ro_re, t.dst):
        continue
    i = max(0, bisect.bisect_right(starts, t.lo) - 1)
    while i < len(current) and current[i][0] <= t.hi:
        n = min(t.hi, current[i][1]) - max(t.lo, current[i][0]) + 1
        if n > 0:
            row = ro[(nice(t.src), LANDS.get(current[i][2], "Other countries"))]
            row["v"] += n; row["dates"].append(t.date); row["blocks"] += 1
        i += 1
chapters["romania"] = sorted((dict(h=list(k), v=r["v"], d=[[min(r["dates"]), max(r["dates"])]], b=[], n=r["blocks"]) for k, r in ro.items()),
                             key=lambda r: -r["v"])

built = db.execute("SELECT max(taken_at) FROM snapshots").fetchone()[0][:10]
target = pathlib.Path(__file__).resolve().parent.parent / "data.json"
loose = {h for paths in chapters.values() for p in paths for h in p["h"] + sum(p.get("real", {}).values(), []) if h and (h in people or is_person(h))}
assert not loose, f"people named in the output: {loose}"
target.write_text(json.dumps(dict(asOf=built, chapters=chapters), ensure_ascii=False, separators=(",", ":")) + "\n")

for key, paths in chapters.items():
    print(f"\n## {key}: {len(paths)} paths, {sum(p['v'] for p in paths):,}")
    for p in paths[:200 if "-v" in sys.argv else 0]:
        print(f"  {p['v']:>10,}  " + " > ".join(map(str, p["h"])), p["d"], p.get("gap", ""))
