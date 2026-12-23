// Copy and settings for each diagram. Numbers quoted here are checked against
// data.json in test/chapters.test.mjs. [[Name]] becomes a button that lights up
// that holder; [text](url) becomes a link.
import data from './data.json' with { type: 'json' }

const DYLEX = 'https://cdncases.alixpartners.com/docs/default-source/insolvency-case-documents/dylex-limited/bankruptcy-proceedings/reports/dylex---supplement-to-3rd-report-to-court---final.pdf?sfvrsn=3645494_5'
const on = (d) => [d, d]
export const FRONTS = ['Telentia', 'Virtuzo', 'OppoBox', 'Contina', 'Univera Network', 'Border Technology', 'Fiber Galaxy', 'Queen Systems', 'Fairway Network', 'Roya Hosting']

export const asOf = data.asOf
export const chapters = [
  {
    id: 'post', nav: 'SkyMall', title: 'SkyMall’s addresses went to Starlink',
    text: [
      'The companies [Quin Gillespie’s post](https://quin.fyi/posts/skymall.html) follows, in one picture. [[SkyMall]] had 2,048 addresses. Oak Point Partners, which buys what is left over from bankruptcies, passed them to SpaceX 48 days after the transfer to it was logged. [[Toys “R” Us]] and most of [[Transform SR|Sears and Kmart]] went to Amazon.',
      'Two things the post leaves out. [[Hills Department Stores|Hills]]’ block kept moving after Amazon and now belongs to Westcloud, the company that runs an AWS region in China. And most of [[Borders]]’ addresses never saw Oak Point: 65,536 of them went to Cerner, a medical-records company, in 2012.',
    ],
    note: 'UT Pan American is a university. It is here because the post mistook it for the airline first.',
    paths: data.chapters.post, even: true, spot: ['SkyMall'], spotLabel: 'SkyMall',
  },
  {
    id: 'oak-point', nav: 'Oak Point', title: 'Everything Oak Point Partners passed on',
    text: [
      'The post names a few of the companies whose addresses went to Oak Point. Here are all of them. [[Montgomery Ward]] went to Reliance Jio, India’s largest mobile network. [[H.H. Gregg]], the appliance chain, went to TicketNetwork. [[ION Geophysical]], an oil-survey firm, went to the Billy Graham Evangelistic Association.',
      'The books don’t balance. The logs show Oak Point receiving 600,320 addresses and sending out 1,002,496. It still has 2,048 of those it received, and 404,224 of those it sent have [[Not in the log|no arrival on record]].',
    ],
    cols: ['Was', 'Passed through', 'Went to'],
    paths: data.chapters.oakpoint, even: true, spot: ['ION Geophysical', 'H.H. Gregg', 'Montgomery Ward'], spotLabel: 'Named above',
  },
  {
    id: 'dylex', nav: 'Dylex', title: 'The bankruptcy reopened for a forgotten /16',
    text: [
      'Dylex, the Canadian company behind BiWay, went bankrupt in 2001. In 2019 a broker noticed it still held 65,536 IP addresses. The court re-appointed the trustee, Equinix bought the block for about C$1,375,000, and creditors who had already received 70 cents on the dollar got almost one cent more.',
      'This diagram follows the money instead of the addresses. A third of the new money was [[Never cashed]]; it went to a government fund for unclaimed dividends.',
    ],
    note: 'Figures are rounded in the [trustee’s report](' + DYLEX + '). Costs are what remains after subtracting the cheques, including about C$7,650 left over. The logs confirm the transfer: 142.215.0.0/16, Dylex to Equinix, 23 March 2020. Lead from a [Hacker News comment](https://news.ycombinator.com/item?id=51026488).',
    unit: 'C$', even: false, spot: ['Never cashed'], spotLabel: 'Never cashed',
    paths: [
      { h: ['Equinix', 'Dylex estate', 'Creditors’ cheques', 'Cashed'], v: 487300, d: [on('2020-04-06'), null, null], n: 0, b: [] },
      { h: ['Equinix', 'Dylex estate', 'Creditors’ cheques', 'Never cashed'], v: 256700, d: [on('2020-04-06'), null, null], n: 0, b: [] },
      { h: ['Equinix', 'Dylex estate', 'Broker, lawyers, trustee, tax'], v: 631000, d: [on('2020-04-06'), null], n: 0, b: [] },
    ],
  },
  {
    id: 'micfo', nav: 'Micfo', title: 'Seized in a fraud case, passed on by the US Marshals',
    text: [
      'Micfo and its chief executive pleaded guilty to twenty counts of wire fraud, for getting addresses out of the American registry through front companies. A court ordered 261,120 addresses forfeited, and in May 2024 they moved to the [[US Marshals Service]], which has been passing them on since late 2025. It has 27,904 left.',
      'Recipients include [[xAI]], [[Athenahealth]] and the [[City Of Lancaster]]. One block ties back to the chapters above: it went from [[Oak Point Partners]] to Micfo in 2015, and the Marshals passed it on ten years later.',
    ],
    cols: ['Came from', 'Micfo', 'Next', 'Went to'],
    note: 'Ribbons that start at Micfo were already registered to it. The total matches the [forfeiture order](https://www.supremecourt.gov/DocketPDF/25/25-6167/384617/20251114165318396_Appendix.Golestan.pdf), which also covers blocks Micfo received in ordinary transfers from other companies. The registry logs the seizure as a “merger or acquisition”.',
    paths: data.chapters.micfo, even: false, spot: FRONTS, spotLabel: 'From an entity named in the forfeiture order',
  },
  {
    id: 'slash-8', nav: 'The /8s', title: 'Where sixteen of the original /8s went',
    text: [
      'In the early days a big organisation could ask for a /8, which is 16.8 million addresses, or 1/256 of the entire IPv4 Internet. Here are sixteen that have since moved, whole or in part; it is not a complete list. Amazon ended up with 42% of all the space in them.',
      '[[General Electric · 3/8|General Electric]] passed every address to Amazon. [[Ham radio operators · 44/8|Ham radio operators]] sold it a quarter of theirs. [[MIT · 18/8|MIT]], [[US Postal Service · 56/8|the Post Office]] and [[Merck · 54/8|Merck]] passed it most of theirs. Apple (17/8), Ford (19/8) and Mercedes-Benz (53/8) show no transfers at all.',
    ],
    cols: ['First holder on record', 'Latest holder on record'],
    note: 'Steps in between are left out. Moves inside one company, such as HP to HP Inc, count as moves here.',
    paths: data.chapters.club, even: false, spot: ['Google'], spotLabel: 'Ended up at Google', body: 620, hideSize: [0],
  },
  {
    id: 'ai', nav: 'AI labs', title: 'Where the AI companies’ addresses came from',
    text: [
      'In June 2026, 3,145,728 addresses went from [[Prudential Insurance]] to CoreWeave. In October another 131,072 went to [[OpenAI]].',
      'The smaller transfers are odder. CoreWeave’s came from [[Pizza Hut]] and a [[General Dynamics|maker of tank ammunition]], among others. Most of [[Anthropic]]’s came from the old National Cash Register company. [[Hugging Face]] and [[Lambda]] got some from universities. xAI’s 256 came from the [[US Marshals Service]], out of the Micfo blocks above.',
    ],
    cols: ['Came from', 'Went to'],
    note: 'Only transfers made directly to these companies, not ones the registry logged as a merger or acquisition. Addresses they rent from cloud providers don’t show up in any log.',
    paths: data.chapters.ai, even: true, spot: ['Pizza Hut', 'US Marshals Service', 'NCR (cash registers)', 'Prudential Insurance'], spotLabel: 'Prudential, Pizza Hut, NCR and the Marshals',
  },
  {
    id: 'ping-pong', nav: 'Ping-pong', title: 'The block that changed hands seven times',
    text: [
      'Hewlett-Packard split in two, its services arm became part of DXC, and DXC passed addresses to Amazon. Then 1,245,184 of them left Amazon again, nearly all of them straight back to DXC.',
      '[[Ziply Fiber|One block]], 15.211.0.0/16, went to Amazon, back to DXC, to Amazon again 98 days later, back to DXC after a year, and finally to a fibre company in the American northwest. The logs don’t give a reason.',
    ],
    note: 'Blocks of 65,536 or larger that went from HP to DXC. The log first calls the DXC company Enterprise Services Latin America; it was renamed DXC US Latin America around January 2021, so they are shown as one.',
    paths: data.chapters.pingpong, even: true, spot: ['Ziply Fiber'], spotLabel: 'Ended up at Ziply Fiber',
  },
  {
    id: 'brands', nav: 'Big names', title: 'More famous names, and where theirs went',
    text: [
      '[[CompuServe]]’s old block passed through Yahoo to PacketHub, a network company in Panama. [[MF Global]], the broker that collapsed in 2011, split its 2,048 between Tesla and the town utility of Indianola. The addresses of a [[Ritz Hotel Casino|casino at the Ritz]] went to Garmin. [[Kent Police (UK)|Kent Police]] passed 65,536 to Microsoft.',
      '[[RadioShack]] was broken up for parts: 46 pieces, which went to rural internet providers, electric co-ops, a school district and Carfax, among others. [[Egghead Software]], a chain that sold boxed software in the 1990s, showed up in the log only in June 2026, going to Amazon, which bought what was left of the company in 2001.',
    ],
    paths: data.chapters.brands, even: true, spot: ['CompuServe', 'MF Global', 'Ritz Hotel Casino', 'RadioShack'], spotLabel: 'CompuServe, MF Global, the Ritz, RadioShack',
  },
  {
    id: 'asn', nav: 'Low AS numbers', title: 'Low AS numbers that changed hands',
    text: [
      'Networks also have ID numbers, called AS numbers. A short one works no better than a long one, but people [on Hacker News](https://news.ycombinator.com/item?id=51026488) compared them to low licence plates, and one put the price of a three-digit one near $100,000.',
      '[[OpenAI]] got AS232 in October 2026 from Merit Network, which had held it since 1988. Reptillian Research’s [[Reptillian Research · AS843|AS843]] is now F5’s. More than half of the numbers here were only handed out in June 2022, then passed on.',
    ],
    note: 'Transfers of AS numbers below 1000 that the registries did not label as mergers; later steps may be. Registration dates are the registries’ own: they are in the transfer logs, except AS926’s, which is in the RIPE NCC’s list of current holders. Three numbers that involve named individuals or an unnamed recipient are left out.',
    unit: 'AS', even: false, paths: data.chapters.asn, spot: ['OpenAI'], spotLabel: 'Now OpenAI’s', body: 200,
  },
  {
    id: 'brazil', nav: 'Brazil', title: 'Eight million Brazilian addresses, sent out through a cable company',
    text: [
      '[[V.tal]] runs the fibre network that used to belong to the Brazilian phone company Oi. In February 2025 it moved 7,110,656 addresses to [[GlobeNet]], its undersea-cable business, which is registered in the United States. Another 968,704 followed in December 2026. That first step stays inside one group.',
      'The second step does not. Since May 2025, 7,010,304 of those addresses have left GlobeNet for 57 other holders. [[Google]] received 2,424,832 in July 2026. BytePlus is ByteDance’s cloud company. SpaceX is here again.',
    ],
    note: 'V.tal [reported](https://teletime.com.br/16/05/2026/v-tal-tem-prejuizo-de-r-524-milhoes-tecto-tera-data-center-de-6-mw-no-para/) about R$55 million from selling IPv4 addresses in early 2026. It [absorbed GlobeNet](https://www.meioemensagem.com.br/marketing/v-tal-incorpora-globenet) in 2022. The log does not say which of these transfers were sales.',
    cols: ['Was', 'Passed through', 'Went to'],
    paths: data.chapters.brazil, even: true, spot: ['Google'], spotLabel: 'Went to Google',
  },
  {
    id: 'apidt', nav: '43/8', title: 'The /8 that was given away, then sold for charity',
    text: [
      'The block 43.0.0.0/8 was set aside around 1990 for Japan’s research networks. In 2020 the unused part was handed to a trust, [[APIDT]], to sell and spend on internet development in Asia and the Pacific.',
      'The log shows 14,680,064 addresses leaving the trust in fifteen months. Half of the /8 went to [[Alibaba]] in a single transfer. A quarter went to Tencent first. Amazon received 1,966,080, and passed 393,216 of them on to the two Chinese companies that run its regions in China.',
    ],
    note: 'The trust’s [accounts](https://www.apidt.org/wp-content/uploads/2022/04/Asia-Pacific-Internet-Development-Trust-2021-Financial-Report-USD.pdf) record US$409 million from the sales up to June 2021. Background from [APNIC](https://blog.apnic.net/2020/03/25/announcement-regarding-ipv4-address-block-43-8/). The step into the trust is not in the log.',
    paths: data.chapters.apidt, even: false, spot: ['Alibaba'], spotLabel: 'Went to Alibaba', body: 300,
  },
  {
    id: 'romania', nav: 'Romania', title: 'Five Romanian companies, five million addresses',
    text: [
      'Romania’s internet grew out of small, unplanned neighbourhood networks. Many let someone else register addresses and lend them out. When addresses ran short, [PCWorld reported](https://www.pcworld.com/article/426844/how-romanias-patchwork-internet-helped-spawn-an-ip-address-industry.html), the registered owner was holding something valuable. It became Jump Management.',
      'Five Romanian companies, Jump Management among them, have transferred away 4,919,808 addresses. The right-hand side is not who received them. It is the country each address is registered in today. [[Saudi Arabia]] has 1,285,632, nearly all from one company. [[Iran]] has 873,216. Syria has 20,480.',
    ],
    note: 'Countries are the codes in the registries’ current files. The five are named as Romanian by PCWorld, by a 2015 Dyn presentation, by their own entries in the RIPE Database, or by the registry’s older files.',
    cols: ['Sent by', 'Registered today in'],
    paths: data.chapters.romania, even: false, spot: ['Saudi Arabia', 'Iran'], spotLabel: 'Now in Saudi Arabia or Iran', body: 460,
  },
  {
    id: 'iran-in', nav: 'Iran: in', title: 'An Iranian mobile network, assembled second-hand',
    text: [
      'Every address here reached the [[Mobile Communication Co. of Iran]], the country’s largest mobile operator, by transfer between 2014 and 2020. That is 2,376,192 addresses. [[Mabna]], another Iranian provider, passed on 720,896. Much of the rest came from companies in Germany and Romania, including one block of 262,144 from ISP-Service.',
      'Five blocks took a longer road. They began with companies in the United States and Australia, moved in 2016 and 2017 to [[Salar FZE]], and reached the operator two to three years later: 212,992 addresses.',
    ],
    note: 'The left column is the holder before the one that passed addresses to the operator, where the log has one. The log records the path. It does not say what anyone knew or intended. The RIPE NCC [says](https://ripe.net/documents/3839/RIPE_NCC_Open_House_-_Internet_in_Iran-merged.pdf) sanctions freeze the records of listed entities and leave other members’ services in place.',
    cols: ['Earlier holder', 'Passed on by', 'Now'],
    paths: data.chapters.mci, even: true, spot: ['Salar FZE'], spotLabel: 'Came through Salar FZE', hideSize: [2],
  },
  {
    id: 'iran-out', nav: 'Iran: out', title: 'Then Iranian providers sent addresses abroad',
    text: [
      'From late 2018, ten Iranian providers passed 1,886,976 addresses to four companies outside Iran. [[Hetzner]], the German hosting company, received 851,968. Three companies in the United Arab Emirates received 1,035,008, most of it from one provider, [[Aria Shatel]].',
      'Some addresses made a return trip. [[ZeXoTeK]], a German company, sent two /16 blocks to Pars Online in 2014. In 2020 Pars Online sent them to Hetzner.',
    ],
    note: 'The left column is blank where the log has no earlier transfer. Two blocks were logged going to Gold IP and then, three months later, from their Iranian holders to Hetzner; they are drawn going to Hetzner. One /15 logged going to Gold IP is left out, because the registry lists it under Aria Shatel again. [Kentik](https://www.kentik.com/blog/from-ukraine-to-the-cloud-stories-of-ipv4-migration/) saw the same moves in routing data. No source gives a reason.',
    cols: ['Earlier holder', 'Iranian provider', 'Went to'],
    paths: data.chapters.iranout, even: true, spot: ['ZeXoTeK'], spotLabel: 'The return trip',
  },
  {
    id: 'ukraine', nav: 'Ukraine', title: 'Ukraine: a Kyiv cable company’s addresses went to Amazon',
    text: [
      '[[Volia]], one of Ukraine’s big cable internet providers, passed 712,704 addresses to Amazon between September 2023 and July 2024. [Kentik](https://www.kentik.com/blog/from-ukraine-to-the-cloud-stories-of-ipv4-migration/), which watches internet routing, says that was most of what Volia had been using in 2022. Another 137,472 went to Datagroup, which bought Volia in 2021.',
      'The thin ribbons are networks from Mariupol, Donetsk and Luhansk. [[Cifrovye Dispetcherskie Sistemy]] is the registered name of Trinity, a Mariupol provider that went offline during the siege in March 2022. In 2015, long before that, it had passed 22,528 addresses to another company; after two more moves they are registered under Russia’s country code. The other 72,960 went to Trinity Telecom in June 2021 and March 2022. The /16 of [[Donbass Electronic Communications]] moved in August 2021 and is also registered in Russia now. [[Byte-SD]], from Luhansk, passed 8,192 to the Palestinian phone company.',
    ],
    note: 'Where these networks were is taken from [Kentik’s account](https://www.kentik.com/blog/exodus-of-ipv4-from-war-torn-ukraine) and from their names. “Registered in Russia” is the country code in the registry today. The log shows who and when. It does not show why, or whether a transfer was freely made. Ukrainian providers raised that worry in 2022, and the RIPE NCC [offered members a way to lock their addresses](https://www.ripe.net/about-us/news/ripe-ncc-response-to-the-letter-from-the-ukrainian-internet-association).',
    paths: data.chapters.ukraine, even: true, spot: ['Cifrovye Dispetcherskie Sistemy', 'Donbass Electronic Communications', 'Lugansky Merezhy', 'SKS-Lugan', 'Byte-SD', 'MariupolTechSvyaz'], spotLabel: 'From Mariupol, Donetsk or Luhansk',
  },
  {
    id: 'seized', nav: 'Seized', title: 'A hosting pool now labelled “seized”',
    text: [
      'PQ Hosting, a Moldovan company renamed Weiss Hosting in 2023, and the similarly named PQ Hosting Plus collected 44,032 addresses in 56 transfers between 2020 and 2025. [Krebs on Security](https://krebsonsecurity.com/2026/05/netherlands-seizes-800-servers-arrests-2-for-aiding-cyberattacks/) reports that PQ Hosting connected [[Stark Industries Solutions]] to the internet. The EU put Stark on its sanctions list on 20 May 2025, over cyberattacks and disinformation. Four days earlier, a block of 256 addresses had moved from Stark to PQ Hosting Plus.',
      'In May 2026 Dutch fiscal investigators [seized more than 800 servers](https://www.fiod.nl/fiod-houdt-twee-verdachten-aan-wegens-overtreding-sanctiewetgeving/) and arrested two men on suspicion of breaking the sanctions. In mid-December 2026 new entries appeared in the RIPE Database under the name NL-FIOD-SEIZED-NET. They cover 43,776 of these addresses.',
    ],
    note: 'The last step is drawn faint because it is not a transfer. It is a label in the RIPE Database, entered under the investigators’ name and not by the registry, read on 23 December 2026. No announcement explains it. Apart from Stark, nothing here suggests the networks on the left did anything wrong.',
    cols: ['Passed on by', 'Collected by', 'Today'],
    paths: data.chapters.seized, even: true, spot: ['Stark Industries Solutions'], spotLabel: 'From Stark Industries',
  },
  {
    id: 'past', nav: 'Notorious hosts', title: 'Where three notorious hosts’ addresses went',
    text: [
      '[[Tibanne]] was the parent company of Mt. Gox, the bitcoin exchange that collapsed in 2014. A Tokyo court ordered Tibanne into bankruptcy in January 2015. A block of 65,536 of its addresses moved on fourteen months later.',
      '[[Santrex]] was a hosting company known for ignoring abuse complaints. It [shut down](https://krebsonsecurity.com/2013/10/bulletproof-hoster-santrex-calls-it-quits/) in October 2013, and its 17,408 addresses moved on over the next seven months. CyberBunker ran from a former military bunker in Germany until police raided it in 2019. [[Zyztm Research Division 10]] and [[Calibour]] are the names its blocks were registered under. [The Register](https://www.theregister.com/2020/06/25/sans_cyberbunker_traffic_analysis/) reported that those 2,304 addresses were sold to pay for lawyers. One piece is now a London broadband company’s.',
    ],
    note: 'Nothing here suggests the companies that received these addresses did anything wrong.',
    paths: data.chapters.past, even: true, spot: ['Zyztm Research Division 10', 'Calibour'], spotLabel: 'CyberBunker’s blocks',
  },
  {
    id: 'north-korea', nav: 'North Korea', title: 'North Korea’s addresses never moved. A pretend one did',
    text: [
      'North Korea has 1,024 addresses of its own. They are one block, registered in 2009, and they appear in none of the five transfer logs. Neither do any of Cuba’s 257,024.',
      'The log does hold a block that pretended. In 2017 [Trend Micro found](https://www.trendmicro.com/en_us/research/17/j/a-closer-look-at-north-koreas-internet.html) VPN services offering a North Korean exit, one of them labelled “North Korea Cloud”, on servers that were really in Western countries. Its range sits inside the block drawn here. The block belonged to [[Fiber Galaxy]], one of the ten shell companies in the Micfo fraud above, and was forfeited to the US Marshals with the rest.',
    ],
    note: 'One block, 172.97.80.0/20. The range Trend Micro listed is 172.97.82.128/25. Country totals are from the registries’ current files.',
    paths: data.chapters.nk, even: false, spot: ['Fiber Galaxy'], spotLabel: 'The whole block', body: 90,
  },
]
