"""Paired study notes and search aliases for the October 2024 pilot."""
import re
NOTES={
'10A':('trial muqadma mukadma insaf munsifana samaat ilzam sunwai adalat','Deewani huqooq aur zimmedariyon ke faislay ya faujdari ilzam mein har shakhs ko munsifana samaat aur qanooni karwai ka haq hai.'),
'11':('labour forced mazdoori majdoori jabri zabardasti ghulami kaam begaar trafficking','Ghulami, jabri mazdoori aur insanon ki khareed o farokht par pabandi hai. Lazmi khidmat ki kuch suratain clause 4 mein di gayi hain.'),
'14':('privacy home ghar izzat raazdari tashaddud saboot torture chaar dewari','Insani izzat aur qanoon ke tehat ghar ki raazdari mehfooz hain. Saboot nikalwane ke liye tashaddud mana hai.'),
'15':('movement safar rehna rehaish sooba shehar jana basna','Shehri Pakistan mein safar aur rehaish ikhtiyar kar sakte hain. Awami mufad mein qanooni aur munasib pabandiyan lag sakti hain.'),
'16':('assembly jalsa protest ehtijaj ijtema jama rally','Shehri baghair hathyar puraman ijtema kar sakte hain. Aman ki khatir qanoon munasib pabandiyan laga sakta hai.'),
'18':('business karobar karobaar dukan dukaan tijarat pesha license rozgar','Shehri jaiz pesha ya karobar kar sakte hain. Qanooni sharaait aur license ki zaroorat ho sakti hai.'),
'19':('speech izhar raye bolna akhbar sahafat press','Shehri apni raye ka izhar kar sakte hain aur sahafat ko azadi hasil hai. Article 19 mein di gayi qanooni hadain lagu hoti hain.'),
'19A':('information maloomat maaloomat records record sarkari','Shehri awami ahmiyat ki maloomat hasil kar sakte hain. Qanooni qawaid aur munasib pabandiyan lagu hoti hain.'),
'23':('property jaidad jaidaad zameen khareedna bechna','Shehri Pakistan mein jaidad khareed, rakh aur bech sakte hain. Aain aur awami mufad ki qanooni pabandiyan lagu hoti hain.'),
'25':('equality barabar barabari jins tafreeq imtiaz musawat mard aurat','Tamam shehri qanoon ke samne barabar hain. Jins ki bunyaad par imtiaz mana hai. Riyasat khawateen aur bachon ke tahaffuz ke liye khaas intizam kar sakti hai.'),
'25A':('education taleem talim taleem school muft lazmi parhai padhai umar bachon','Riyasat ko 5 se 16 saal ke tamam bachon ke liye qanoon ke mutabiq muft aur lazmi taleem deni hai.'),
'77':('tax mahsul mehsool parliament taxation','Wafaqi tax lagane ke liye Parliament ke banaye hue qanoon ki ijazat zaroori hai.'),
'175':('jurisdiction adalaton ikhtiyar ikhtiyarat courts','2024 ke nuskhe mein Supreme Court aur High Courts ka zikr hai. Adalat ke ikhtiyarat Aain ya qanoon se milte hain.'),
'184':('disputes tanaza soobai wafaqi hukoomaton federation','2024 ke nuskhe mein do ya zyada hukoomaton ke darmiyan tanaza seedha Supreme Court ke paas jata tha. Is nuqtay ke liye taza tarameem zaroor dekhein.')
}
def expand(q):
    words=set(re.findall('[a-z0-9]+',q.lower()))
    refs=re.findall(r'\b(?:article|art|dafa)\s*(\d+a?)\b',q.lower())
    if refs: return ' '.join(refs)
    return q+' '+' '.join(v.split()[0] for v,_ in NOTES.values() if words.intersection(v.split()[1:]))
def localize(rows,lang):
    for r in rows:
        if lang=='ru' and r.get('section') in NOTES:
            r['text']=NOTES[r['section']][1]
    return rows
