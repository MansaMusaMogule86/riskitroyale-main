-- Generated from src/lib/catalog.ts. Original PDF contents are pending.
insert into public.workspaces(id,name) values ('a0000000-0000-4000-8000-000000000001','Riskit Royale') on conflict do nothing;
insert into public.sources(workspace_id,key,title,state,section) values ('a0000000-0000-4000-8000-000000000001','brief','Royal Intelligence project brief','Available','§05 shortlist · §18 sprint') on conflict do nothing;
insert into public.sources(workspace_id,key,title,state,section) values ('a0000000-0000-4000-8000-000000000001','growth-plan','Global Growth Plan','Awaiting PDF','Original source') on conflict do nothing;
insert into public.sources(workspace_id,key,title,state,section) values ('a0000000-0000-4000-8000-000000000001','execution-appendix','Execution Appendix','Awaiting PDF','Original source') on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','coin-bureau','Coin Bureau','English',array['Creator shortlist'],array['Project brief §05 · English · Coin Bureau']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · English','Coin Bureau','Coin Bureau','Unverified','coin-bureau')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','bankless','Bankless','English',array['Creator shortlist','Media and advertising'],array['Project brief §05 · English · Bankless','Project brief §05 · Media and advertising platforms · Bankless']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · English','Bankless','Bankless','Unverified','bankless')
on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Media and advertising platforms','Bankless','Bankless','Unverified','bankless')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','the-defiant','The Defiant','English',array['Creator shortlist','Media and advertising'],array['Project brief §05 · English · The Defiant','Project brief §05 · Media and advertising platforms · The Defiant']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · English','The Defiant','The Defiant','Unverified','the-defiant')
on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Media and advertising platforms','The Defiant','The Defiant','Unverified','the-defiant')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','benjamin-cowen','Benjamin Cowen','English',array['Creator shortlist'],array['Project brief §05 · English · Benjamin Cowen']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · English','Benjamin Cowen','Benjamin Cowen','Unverified','benjamin-cowen')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','thechartguys','TheChartGuys','English',array['Creator shortlist'],array['Project brief §05 · English · TheChartGuys']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · English','TheChartGuys','TheChartGuys','Unverified','thechartguys')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','incomesharks','IncomeSharks','English',array['Creator shortlist'],array['Project brief §05 · English · IncomeSharks']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · English','IncomeSharks','IncomeSharks','Unverified','incomesharks')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','ivan-prats','Ivan Prats / Macro Inversor','Spanish',array['Creator shortlist'],array['Project brief §05 · Spanish · Ivan Prats / Macro Inversor']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Spanish','Ivan Prats / Macro Inversor','Ivan Prats / Macro Inversor','Unverified','ivan-prats')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','bitcoin-hoy','Bitcoin Hoy','Spanish',array['Creator shortlist'],array['Project brief §05 · Spanish · Bitcoin Hoy']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Spanish','Bitcoin Hoy','Bitcoin Hoy','Unverified','bitcoin-hoy')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','augusto-backes','Augusto Backes','Brazilian Portuguese',array['Creator shortlist'],array['Project brief §05 · Brazilian Portuguese · Augusto Backes']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Brazilian Portuguese','Augusto Backes','Augusto Backes','Unverified','augusto-backes')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','bo-williams','Bo Williams / PhiCube','Brazilian Portuguese',array['Creator shortlist'],array['Project brief §05 · Brazilian Portuguese · Bo Williams / PhiCube']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Brazilian Portuguese','Bo Williams / PhiCube','Bo Williams / PhiCube','Unverified','bo-williams')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','crypto-ramco','Crypto Ramco','Turkish',array['Creator shortlist'],array['Project brief §05 · Turkish · Crypto Ramco']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Turkish','Crypto Ramco','Crypto Ramco','Unverified','crypto-ramco')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','merov-crypto','Merov Crypto','French',array['Creator shortlist'],array['Project brief §05 · French · Merov Crypto']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · French','Merov Crypto','Merov Crypto','Unverified','merov-crypto')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','ramy-alame','Ramy Alame','Arabic',array['Creator shortlist'],array['Project brief §05 · Arabic · Ramy Alame']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Arabic','Ramy Alame','Ramy Alame','Unverified','ramy-alame')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','coinmarketcap','CoinMarketCap',null,array['Media and advertising'],array['Project brief §05 · Media and advertising platforms · CoinMarketCap']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Media and advertising platforms','CoinMarketCap','CoinMarketCap','Unverified','coinmarketcap')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','coingecko','CoinGecko',null,array['Media and advertising'],array['Project brief §05 · Media and advertising platforms · CoinGecko']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Media and advertising platforms','CoinGecko','CoinGecko','Unverified','coingecko')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','coinzilla','Coinzilla',null,array['Media and advertising'],array['Project brief §05 · Media and advertising platforms · Coinzilla']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Media and advertising platforms','Coinzilla','Coinzilla','Unverified','coinzilla')
on conflict do nothing;
insert into public.prospects(workspace_id,key,name,language,categories,"references") values ('a0000000-0000-4000-8000-000000000001','dex-screener','DEX Screener',null,array['Media and advertising'],array['Project brief §05 · Media and advertising platforms · DEX Screener']) on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values ('a0000000-0000-4000-8000-000000000001','brief','Project brief §05 · Media and advertising platforms','DEX Screener','DEX Screener','Unverified','dex-screener')
on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,1,'Founding cohort preparation','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 1','Founding cohort preparation.','Founding cohort preparation','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=1 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,2,'First practice event','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 2','First practice event.','First practice event','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=2 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,3,'Event recap and result review','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 3','Event recap and result review.','Event recap and result review','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=3 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,4,'Community administrator interviews','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 4','Community administrator interviews.','Community administrator interviews','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=4 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,5,'Scheduled community event preparation','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 5','Scheduled community event preparation.','Scheduled community event preparation','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=5 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,6,'Editorial replay content','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 6','Editorial replay content.','Editorial replay content','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=6 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,7,'Second community preparation','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 7','Second community preparation.','Second community preparation','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=7 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,8,'Community practice event','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 8','Community practice event.','Community practice event','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=8 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,9,'Recap and approved content production','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 9','Recap and approved content production.','Recap and approved content production','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=9 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,10,'Substantive community discussion','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 10','Substantive community discussion.','Substantive community discussion','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=10 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,11,'Consented email digest','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 11','Consented email digest.','Consented email digest','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=11 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,12,'Community feedback and approved event assets','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 12','Community feedback and approved event assets.','Community feedback and approved event assets','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=12 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,13,'Operational and retention review','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 13','Operational and retention review.','Operational and retention review','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=13 on conflict do nothing;
insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values ('a0000000-0000-4000-8000-000000000001',14,14,'Evidence-based go or no-go review','Provisional') on conflict do nothing;
insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select 'a0000000-0000-4000-8000-000000000001','brief','18 · Day 14','Evidence-based go or no-go review.','Evidence-based go or no-go review','Unverified',id
from public.strategy_milestones where workspace_id='a0000000-0000-4000-8000-000000000001' and horizon=14 and day=14 on conflict do nothing;
