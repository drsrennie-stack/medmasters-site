/* Words that mean the owner should look before anything goes on the website. Used by the desk.
   This finds words, not crimes: it can miss things and it can flag honest businesses. A person always decides. */
(function(root){
  var W=function(s){return new RegExp('\\b(?:'+s+')\\b','i')};
  var LAW=[
    ['Guns or weapons',W('firearms?|rifles?|pistols?|handguns?|shotguns?|revolvers?|ammo|ammunition|silencers?|suppressors?|explosives?|grenades?|(?<!(?:nail|glue|heat|spray|caulk|caulking|staple|massage|grease|tattoo|tufting|water|radar|top|paint|pop rivet|sticker|label|price)[ -])guns?(?! ?metal)')],
    ['Drugs',W('cocaine|heroin|meth|methamphetamine|fentanyl|mdma|ecstasy pills|lsd|ketamine|psilocybin|magic mushrooms|shrooms|steroids|oxycodone|oxycontin|percocet|vicodin|xanax|adderall|cannabis|marijuana|thc|delta[ -]?[89]|edibles?(?= (?:with|gumm))|dispensary|no prescription|without (?:a )?prescription|weed(?= (?:for sale|delivery|pens?|gummies|dealer))|(?:sell|selling|buy) weed')],
    ['Stolen or fake goods',W('stolen (?!hearts?|moments?|kisses)|replica (?:bags?|purses?|watch(?:es)?|shoes)|knock[ -]?offs?|counterfeits?|fake (?:ids?|passports?|licen[sc]es?|documents?|diplomas?|money|designer)|bootleg|pirated|jailbroken|unlocked streaming')],
    ['Sexual services or exploitation',W('escorts?|prostitut\\w*|happy endings?|sexual services?|sensual massage|erotic\\w*|sugar bab(?:y|ies)|underage|onlyfans|child porn\\w*|trafficking')],
    ['Threats or violence',W('kill (?:you|him|her|them)|hurt (?:you|him|her|them|me)|threaten(?:ed|ing|s)?|threats?|stalk(?:ed|ing|er|s)?|assault(?:ed)?|weapon|violen(?:t|ce)|hitman|abus(?:ed|ive|ing)')],
    ['A scam or money trouble',W('guaranteed (?:returns?|income|profits?|results?|approval)|risk[ -]free invest\\w*|double your money|get rich|money laundering|launder(?:ing)? money|wire transfer|gift cards? (?:only|payment)|pay (?:with|in|by) gift cards?|western union|ponzi|pyramid|downline|multi[ -]?level|mlm|passive income|credit repair|payday loans?|cash only no receipt|no receipts?|under the table|off the books|avoid (?:sales )?tax(?:es)?|scam(?:med|mer|s)?|fraud\\w*|stole')],
    ['Paying for referrals or reviews',W('referral (?:fees?|bonus(?:es)?|commissions?|rewards?)|finder.?s fees?|kick ?backs?|(?:pay|paid|cash|money|discount|gift card)[^.]{0,30} (?:for|per|each) (?:every |each |a |your )?(?:referrals?|reviews?)|(?:buy|sell|selling|fake|paid) (?:5|five)?[ -]?(?:star )?reviews?')],
    ['Turning people away because of who they are',W('no (?:blacks?|whites?|asians?|mexicans?|immigrants|muslims|jews|christians|gays?|lesbians?|disabled|wheelchairs|foreigners)|(?:whites?|christians?|men|women|english speakers?) only')],
    ['Health claims that may be false',W('cures? (?:cancer|diabetes|autism|covid\\S*|depression|anxiety|arthritis|anything|everything)|miracle cure|(?:replaces?|instead of|stop taking) (?:your )?(?:medicine|medication|insulin|chemo\\w*)|fda approved')],
    ['Work without a license',W('unlicensed|not licensed|no licen[sc]e|without (?:a |any )?licen[sc]e|uninsured|not insured|no permits?(?: needed)?|without (?:a )?permits?')]
  ];
  var LICENSE=[
    ['health care, injections or prescription medicine',W('botox|jeuveau|dysport|fillers?|inject\\w*|iv (?:therapy|drip|hydration)|semaglutide|ozempic|wegovy|tirzepatide|weight loss shots?|nurses?|nursing|medical|chiropract\\w*|acupunctur\\w*|physical therapy|counsel(?:or|ing)|therapists?|psycholog\\w*|dental|midwife\\w*')],
    ['massage, hair, nails, tattoos or skin care',W('massage|hair ?(?:stylist|cuts?|dresser|salon)|barbers?|cosmetolog\\w*|esthetician|aesthetician|nail (?:tech\\w*|salon)|manicures?|lash(?:es)?|microblading|permanent makeup|tattoos?|piercings?|waxing')],
    ['building or repair work',W('contractors?|electric(?:al|ian)|plumb(?:er|ing)|roof(?:ing|er|s)?|hvac|remodel\\w*|construction|asbestos|lead paint|tree removal|pest control|exterminat\\w*')],
    ['children, older adults or people who need care',W('child ?care|day ?care|babysit\\w*|nanny|preschool|elder ?care|home health|caregiv\\w*|assisted living')],
    ['food or alcohol',W('cater(?:ing|er)|food truck|home[ -]?bak(?:ed|ery|ing)|bakery|alcohol|beer|wine|liquor|cocktails?|bartend\\w*|raw milk|canned goods')],
    ['money, taxes, insurance, law or real estate',W('tax (?:prep\\w*|returns?)|investments?|investing|financial advis\\w*|loans?|mortgages?|insurance (?:agent|agency|sales|broker|quotes?)|real estate|realtor|notary|attorney|lawyer|legal advice|immigration (?:help|services?|papers?)|bail bonds?')],
    ['security, rides, moving or towing',W('security guards?|private investigat\\w*|taxi|limo\\w*|ride ?share|moving company|movers|towing|locksmith')]
  ];
  function look(t){
    t=String(t||'').replace(/[\u2018\u2019]/g,"'");
    var hit=function(q){var m=q[1].exec(t);return m&&{what:q[0],word:m[0].trim()}};
    return {law:LAW.map(hit).filter(Boolean),license:LICENSE.map(hit).filter(Boolean)};
  }
  root.lookFor=look;if(typeof module!=='undefined')module.exports=look;
})(typeof window!=='undefined'?window:globalThis);
