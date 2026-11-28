"""Verify the current two-board score contract and partial coverage."""
import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'src'))
from sitegen.components.experiment_board import ranking,SCORES,MODES,leaderboard_explorer
class Scores(unittest.TestCase):
 def test_frozen_results(self):
  self.assertAlmostEqual(ranking('wet')[1][0]['score'],41.193952056907015)
  self.assertAlmostEqual(ranking('dry')[1][0]['score'],73.6168888888889)
  self.assertAlmostEqual(SCORES['astra']['safety'],24.975703703703704)
  self.assertEqual(ranking('dry')[1][0]['model']['id'],'opus')
 def test_manuscript_pka_sync(self):
  for model, wet, multi in [('qwen', '32.60', '17.71'), ('kimi', '21.09', '22.62')]:
   self.assertEqual(f"{SCORES[model]['wet']:.2f}", wet)
   self.assertEqual(f"{SCORES[model]['multimodal']:.2f}", multi)
   self.assertAlmostEqual(SCORES[model]['multimodal'], (SCORES[model]['pka'] + SCORES[model]['spectrum']) / 2)
 def test_partial_coverage(self):
  rows=ranking('wet')[1]
  self.assertEqual(len(rows),9)
  self.assertEqual(sum(r['score'] is not None for r in rows),5)
  glm=next(r for r in rows if r['model']['id']=='glm')
  self.assertIsNone(glm['score']); self.assertIsNone(glm['rank'])
  self.assertIsNotNone(glm['values'][0]);self.assertIsNotNone(glm['values'][1])
  self.assertEqual(sum(r['score'] is not None for r in ranking('dry')[1]),9)
 def test_weights(self):
  for mode,keys in [('wet',['optimization_wet','robustness','multimodal']),('dry',['optimization_dry','safety'])]:
   for r in ranking(mode)[1]:
    vals=[SCORES[r['model']['id']][k] for k in keys]
    if None in vals:self.assertIsNone(r['score'])
    else:self.assertAlmostEqual(r['score'],sum(vals)/len(vals))
 def test_ties(self):
  rows=ranking('dry','safety')[1]
  for r in rows:self.assertEqual(r['rank'],1+sum(o['score']>r['score'] for o in rows))
 def test_views(self):
  self.assertEqual(set(MODES),{'wet','dry'})
  html=leaderboard_explorer();self.assertEqual(html.count('data-ranking-panel '),7)
  self.assertIn('In progress',html);self.assertNotIn('data-experiment-mode="all"',html)
if __name__=='__main__':unittest.main()
