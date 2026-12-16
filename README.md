# OpsRecall
a working website for microsoft hackathon


Because: backend (step 2)

Hindsight is the memory layer; Claude (Anthropic API) judges new proposals against recalled history.

Run
bash
pip install -r requirements.txt
cp .env.example .env          # add ANTHROPIC_API_KEY (+ Hindsight cloud key/URL if not local)
# local Hindsight (or use Hindsight Cloud, promo MEMHACK1218):
docker run -p 8888:8888 -p 9999:9999 ghcr.io/vectorize-io/hindsight:latest
python seed.py                # load 6 demo decisions
uvicorn main:app --reload     # http://localhost:8000/docs

Note: the Hindsight docker image needs an LLM key of its own; see its docs for the env vars.

Endpoints
Route	Hindsight call	Purpose
POST /decisions	retain	Log a decision
POST /ask	recall (+ Claude)	Verdict on a proposal
POST /feedback	retain	Learning loop: feedback becomes memory
GET /insights	reflect	Patterns across all decisions