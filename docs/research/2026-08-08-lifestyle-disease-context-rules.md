# Evidence boundaries for lifestyle-to-disease context rules

Date: 2026-08-08

## Conclusion

MAHA can use an evidence-backed chain of:

```text
reported answer
  -> threshold observation, when the answer contains enough information
  -> conditions associated with that behaviour in an authoritative source
  -> separately labelled Malaysian population statistics for those conditions
```

It must not implement `habit -> predicted disease`, `habit -> personal probability`, or imply that a DOSM death count is attributable to the user's behaviour. The current product contract already requires population context and lifestyle observations to remain separate.

The present questionnaire supports a useful generic tobacco observation and, with an explicit serving definition, a fruit-and-vegetable threshold. Alcohol frequency, physical-activity days, and sugary-drink frequency do not contain enough quantity or intensity information for authoritative health thresholds.

Changing the questionnaire fields is a product decision because `PRODUCT.md` currently fixes the accepted inputs.

## Rule candidates and questionnaire sufficiency

| Current input | Defensible observation | Associated-condition context | Is the current answer sufficient? | Minimum questionnaire change |
| --- | --- | --- | --- | --- |
| Tobacco status: never, former, current | `current -> current tobacco exposure reported`. WHO states that all tobacco forms are harmful and there is no safe exposure level. | Cancer, heart disease, stroke, and respiratory/lung disease may be shown as associated conditions. | **Yes** for a generic current-use observation and quit-oriented action. **No** for dose-dependent claims or interpreting residual risk for former users. | None for the generic rule. For tailoring, add product type, daily/occasional use, quantity per day, duration, and years since quitting. |
| Alcohol days per week | `days > 0 -> alcohol use reported`. WHO states that even low consumption carries some risk. | Liver disease, heart disease, several cancers, mental-health conditions, and injuries may be shown as associated outcomes. | **No** for "hazardous", "heavy", or guideline-compliant classification. WHO states that risk depends on volume, frequency, and drinking pattern. | Add standard drinks on a typical drinking occasion and whether a heavy-drinking occasion occurred in the past 30 days. Prefer a validated AUDIT-C or WHO STEPS-compatible question set and a local standard-drink show card. |
| Physical-activity days per week | `weekly moderate-equivalent minutes < 150 -> below the WHO adult recommendation`. | Cardiovascular disease, type 2 diabetes, breast cancer, and colon cancer may be shown as conditions whose prevention and control are supported by regular activity. | **No.** Days alone cannot distinguish five two-minute sessions from two 90-minute sessions. | Add minutes and intensity. The smallest robust version collects weekly moderate-intensity minutes and vigorous-intensity minutes. Add muscle-strengthening days only if MAHA will assess that separate recommendation. |
| Combined fruit and vegetable servings per day | `total < 5 defined servings/day -> below the WHO STEPS indicator`; WHO's dietary guidance uses at least 400 g/day for people older than 10. | Use broad diet-related NCD context, not a claim that low intake caused a specific disease in the user. | **Partly.** The number is usable only if MAHA defines a serving with concrete examples. A combined field cannot assess Malaysia's separate recommendation of at least three vegetable servings plus two fruit servings. | Minimal: retain the combined field, define its serving measure, and make only a total-intake observation. Better: collect fruit and vegetable servings separately with local serving examples. |
| Sugary-drink days per week | `days > 0 -> sugary-drink use reported`, suitable as an action or spending opportunity. | Unhealthy weight gain is directly supported by WHO guidance; Malaysia MOH also associates excessive sugary-drink intake with overweight, obesity, and diet-related NCDs. | **No** for an "unhealthy" threshold. Frequency does not give drink volume, serving count, sugar concentration, or free sugars from other foods. WHO's threshold is total free sugar below 10% of energy, preferably 5% or less, not a number of sugary-drink days. | Add servings or millilitres per consumption day and sugar grams per serving/product. Assessing the full WHO free-sugar threshold would also require other free-sugar intake and total energy; otherwise keep the output as a non-threshold reduction opportunity. |

Sources:

- [WHO: Tobacco and nicotine](https://www.who.int/en/news-room/fact-sheets/detail/tobacco) states that all tobacco use is harmful, there is no safe exposure level, and identifies cancer, cardiovascular, respiratory, and other health effects.
- [WHO: Alcohol fact sheet](https://www.who.int/news-room/fact-sheets/detail/alcohol) states that no alcohol consumption is risk-free and that harm depends on amount, frequency, pattern, and personal context; it lists liver disease, heart disease, cancers, mental-health conditions, and injuries.
- [WHO: AUDIT guidelines](https://www.who.int/publications/i/item/WHO-MSD-MSB-01.6a) provides a validated screen using drinking frequency, typical standard-drink quantity, and heavy-occasion frequency.
- [WHO: Physical activity](https://www.who.int/europe/news-room/fact-sheets/item/physical-activity) recommends 150-300 minutes of moderate activity or 75-150 minutes of vigorous activity weekly for adults, plus muscle strengthening on at least two days.
- [WHO STEPS fact-sheet analysis guide](https://www.who.int/docs/default-source/ncds/ncd-surveillance/steps/part6-section3b.pdf) defines insufficient activity using moderate-equivalent minutes, uses less than five fruit-and-vegetable servings per day, and shows that alcohol heavy-episodic classification requires more than frequency alone.
- [WHO: Healthy diet](https://www.who.int/news-room/fact-sheets/detail/healthy-diet) recommends at least 400 g of fruit and vegetables per day and limits free sugars to less than 10% of daily energy, preferably 5% or less.
- [Malaysia MOH: Malaysian Dietary Guidelines 2020](https://hq.moh.gov.my/nutrition/wp-content/uploads/2024/03/latest-01.Buku-MDG-2020_12Mac2024.pdf) provides the national adult diet context, including separate fruit and vegetable recommendations and limiting sugar in foods and drinks.
- [Malaysia MOH: sugar-sweetened beverages and diet-related NCD prevention](https://hq.moh.gov.my/nutrition/cawangan-pemakanan-komuniti-inter-agensi/) reports Malaysian sugary-drink consumption context and describes excessive sugary-drink intake, inactivity, overweight, obesity, and diet-related NCDs without defining a safe days-per-week threshold.

## Malaysian disease statistics are a separate evidence layer

The current approved OpenDOSM snapshot, `death_sex_ethnic_2024.csv`, contains deaths and crude death rates by sex and ethnicity. It does **not** contain causes of death. It therefore cannot supply a disease-specific card.

A new verified cause-of-death snapshot is required. DOSM's latest release reports for 2024 that:

- ischaemic heart disease accounted for 17,421 deaths, or 13.0% of medically certified deaths;
- diabetes mellitus accounted for 6,929 deaths, or 5.2%;
- malignant neoplasms of the bronchus or lung accounted for 2.1%; and
- medically certified causes covered 67.3% of all recorded deaths.

Source: [DOSM, Statistics on Causes of Death, Malaysia, 2025](https://www.dosm.gov.my/portal-main/release-content/statistics-on-causes-of-death-malaysia-2025), which reports 2024 data.

These statistics answer, "How common was this cause among medically certified Malaysian deaths?" They do not answer, "What is this user's chance of developing the disease?" They also do not establish what share of those deaths was caused by tobacco, alcohol, inactivity, diet, or sugary drinks.

## Example presentation

For a user reporting current tobacco use:

> **Current tobacco use reported**
>
> All forms of tobacco use are harmful. Tobacco use is associated with heart disease, stroke, respiratory disease, and multiple cancers.
> Source: World Health Organization.

Then, in a visually separate population card:

> **Malaysian population context: ischaemic heart disease**
>
> In 2024, ischaemic heart disease accounted for 13.0% of medically certified deaths in Malaysia. Medically certified causes covered 67.3% of all recorded deaths. This population statistic does not estimate your personal likelihood.
> Source: Department of Statistics Malaysia.

The UI should label the diseases as **associated conditions**, not "your matched diseases". Multiple observations should remain independent and unranked; the same disease can be associated with more than one behaviour without combining the evidence into a score.

## Smallest credible first release

1. Enable a generic current-tobacco observation and associated-condition context.
2. Define fruit/vegetable serving size, then enable only the total less-than-five observation.
3. Keep alcohol and sugary drinks as reported-use/action opportunities until quantity questions are approved.
4. Do not classify physical inactivity until minutes and intensity are collected.
5. Add a separately governed DOSM cause-of-death snapshot before showing disease-specific Malaysian statistics.
