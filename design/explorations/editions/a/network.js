(() => {
  'use strict'
  const field = document.getElementById('network')
  const el = q => field.querySelector(q)
  const atlas = el('.bf-globe')
  const cards = [...field.querySelectorAll('.b-film')]
  const buttons = [...field.querySelectorAll('[data-filter],[data-pin]')]
  const film = el('#inspector-video')
  const play = el('#inspector-play')
  const press = (button, state) => button.setAttribute('aria-pressed', String(state))
  let visible = cards

  function playFilm() {
    const src = film.src
    film.controls = true
    play.hidden = true
    film.play().catch(() => {
      if (film.src !== src || !film.paused) return
      film.controls = false
      play.hidden = false
    })
  }
  function inspect(card, animated = true) {
    const {name,description,src,region} = card.dataset
    if (src !== film.getAttribute('src')) {
      film.pause()
      film.controls = false
      play.hidden = false
      film.poster = card.querySelector('img').src
      film.src = src
      film.load()
    }
    el('#inspector-title').textContent = name
    el('#inspector-desc').textContent = description
    el('#inspector-meta').textContent = card.querySelector('small').textContent
    el('#inspector-plate').textContent = 'Film ' + (visible.indexOf(card)+1) + ' of ' + visible.length
    play.setAttribute('aria-label', 'Play ' + name)
    cards.forEach(c => press(c, c === card))
    for (const pin of pins) pin.classList.toggle('b-showing', pin.dataset.pin === region)
    sync(animated)
  }
  function filter(region) {
    visible = cards.filter(c => region === 'all' || c.dataset.region === region)
    for (const card of cards) card.hidden = !visible.includes(card)
    buttons.forEach(b => press(b, (b.dataset.filter || b.dataset.pin) === region))
    inspect(visible[0])
  }
  function revealPlayer() {
    const rect = film.getBoundingClientRect()
    if (rect.top < document.querySelector('body > header').offsetHeight || rect.bottom > innerHeight) {
      el('.b-inspector').scrollIntoView({block:'center',behavior:'instant'})
    }
  }
  buttons.forEach(b => b.onclick = () => filter(b.dataset.filter || b.dataset.pin))
  cards.forEach(card => card.onclick = () => {
    inspect(card)
    revealPlayer()
  })
  play.onclick = playFilm
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) film.pause()
  })

  const canvas = atlas.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const pins = [...atlas.querySelectorAll('[data-pin]')]
  const radians = Math.PI/180
  const point = (lon,lat) => {
    const r = Math.cos(lat*radians)
    return [r*Math.sin(lon*radians), Math.sin(lat*radians), r*Math.cos(lon*radians)]
  }
  // Equal-area samples from design/originals/map/land.geojson, Natural Earth 1:110m.
  const samples = atob('AAAAAQACAQABAQECAQMBBAEFAQYBBwEIAgACAQICAgMCBAIFAgYCBwIIAgkCCgILAgwCDQIOAg8DAgMDAwQDBQMGAwcDCAMJAwoDCwMMAw0DDgMPAxADEQMSAxMDFAMVBAIEAwQEBAUEBgQHBAgECQQKBAsEDAQNBA4EDwQQBBEEEgQTBBQEFQQWBBcEGAQZBBoFAgUDBQQFBQUGBQcFCAUJBQoFDQUOBQ8FEAURBRIFEwUUBRUFFgUXBRgFGQUaBRsFHAUdBR4FHwYEBgUGBgYHBggGCQYKBgsGDQYOBhEGEgYTBhQGFQYWBhcGGAYZBhoGGwYcBh0GHgYfBiAGIQYiBiMGJAYlBiYHAwcEBwUHBgcHBwgHCQcKBwsHDAcQBxIHEwcUBxUHFgcXBxgHGQcaBxsHHAcdBx4HHwcgByEHIgcjByQHJQcmBycHKAcpByoHKwcsCAQIBQgGCAcICAgJCAoICwgMCA0IDggWCBcIGAgZCBoIGwgcCB0IHggfCCAIIQgiCCMIJAglCCYIJwgoCCkIKggrCCwILQguCC8IMAgxCDIJBQkGCQcJCAkJCQoJCwkMCQ0JDgkPCRAJEQkaCRsJHAkdCR4JHwkgCSEJIgkjCSQJJQkmCScJKAkpCSoJKwksCS0JLgkvCTAJMQkyCTMJNAk1CTYJNwoLCg4KDwoQChEKEgoTChQKHgofCiAKIQoiCiMKJAolCiYKJwooCikKKgorCiwKLQouCi8KMAoxCjIKMwo0CjUKNgo3CjgKOQo6CjsKPAo9Cj4LFgsgCyELIgsjCyQLJQsmCycLKAspCyoLKwssCy0LLgsvCzALMQsyCzMLNAs1CzYLNws4CzkLOgs7CzwLPQs+Cz8LQAtBC0ILQwtEDBcMGAwnDCgMKQwqDCsMLAwtDC4MLwwwDDEMMgwzDDQMNgw3DDgMOQw6DDsMPAw9DD4MPwxADEEMQgxDDEQMRQxGDEcMSAxJDEoNGA0ZDRoNMA0xDTINMw00DTUNNg03DTgNOg07DTwNPQ0+DT8NQA1BDUINQw1EDUUNRg1HDUgNSQ1KDUsNTA1NDjcOOA45DjoOOw48Dj0OQA5BDkIOQw5EDkUORg5HDkgOSQ5KDksOTA5NDk4OTw5QDx0PPA89D0oPTA9ND08PUA9RD1IQIBEjFykXKhcrGCoYKxgsGSsZLBktGTEaLBotGi4bLRsuGy8bMBwwHDEcMhwzHTAdMR0yHTMdoB2hHjIeMx40HjUeNh6mHqcfMx80HzUfNh83H58fqyA1IDYgNyA4IKIgoyCwILEhNiE3ITghOSE6ITshtiI4IjkiOiI7IjwiPSI+Ij8iqCKqIrkiuiM5IzojOyM8Iz0jPiM/I0AjqiOrI6wjrSOuI68jvCQ7JDwkPSQ+JD8kQCRBJEIkrSSuJK8ksCSxJLIksyTAJTwlPSU+JT8lQCVBJUIlQyVEJUUlbiVvJXAlcSWjJaQlpSWmJaclryWwJbElsiWzJbQltSW2JbcmPSY+Jj8mQCZBJkImQyZEJkUmRiZHJnAmcSZyJnMmdCZ1JqcmqCapJqomqyasJrEmsiazJrQmtSa2JrcmuCa5Jromuyc+Jz8nQCdBJ0InQydEJ0UnRidHJ0gnSSdxJ3Incyd0J3Undid3J6gnqSeqJ6snrCetJ64nryewJ7EnsiezJ7QntSe2J7cnuCe5J7onuye8J70oPyhAKEEoQihDKEQoRShGKEcoSChJKEooSyhyKHModCh1KHYodyh4KHkoeiirKKworSiuKK8osCixKLIosyi0KLUotii3KLgouSi6KLsovCi9KL4ovyjAKMEpQClBKUIpQylEKUUpRilHKUgpSSlKKUspTClzKXQpdSl2KXcpeCl5KXopeyl8Ka0primvKbApsSmyKbMptCm1KbYptym4Kbkpuim7KbwpvSm+Kb8pwCnBKcIpwypBKkIqQypEKkUqRipHKkgqSSpKKksqTCpNKnQqdSp2KncqeCp5Knoqeyp8Kn0qfiqvKrAqsSqyKrMqtCq1KrYqtyq4Krkquiq7KrwqvSq+Kr8qwCrBKsIqwyrEKsUqxitCK0MrRCtFK0YrRytIK0krSitLK0wrTStOK08rdSt2K3creCt5K3oreyt8K30rfit/K4ArhyuIK7ErsiuzK7QrtSu2K7cruCu5K7oruyu8K70rviu/K8ArwSvCK8MrxCvFK8YrxyvILEMsRCxFLEYsRyxILEksSixLLEwsTSxOLE8sUCxRLFIsdyx4LHkseix7LHwsfSx+LH8sgCyBLIIsgyyJLIosiyy0LLUstiy3LLgsuSy6LLssvCy9LL4svyzALMEswizDLMQsxSzGLMcsyCzJLMotRC1FLUYtRy1ILUktSi1LLUwtTS1OLU8tUC1RLVItUy1ULVUteC15LXotey18LX0tfi1/LYAtgS2CLYMthC2KLYstjC22LbctuC25Lbotuy28Lb0tvi2/LcAtwS3CLcMtxC3FLcYtxy3ILcktyi3LLkUuRi5HLkguSS5KLksuTC5NLk4uTy5QLlEuUi5TLlQuVS5WLnkuei57LnwufS5+Ln8ugC6BLoIugy6ELoUujC6NLo4uuy68Lr0uvi6/LsAuwS7CLsMuxC7FLsYuxy7ILskuyi7LLswvRS9GL0cvSC9JL0ovSy9ML00vTi9PL1AvUS9SL1MvVC9VL1YvVy95L3ovey98L30vfi9/L4AvgS+CL4MvhC+FL4Yvhy+NL44vjy++L78vwC/BL8Ivwy/EL8Uvxi/HL8gvyS/KL8svzDBFMEYwRzBIMEkwSjBLMEwwTTBOME8wUDBRMFIwUzBUMFUwVjBXMFgwWTB6MHswfDB9MH4wfzCAMIEwgjCDMIQwhTCGMIcwiDCJMIowjzCQMJEwwDDBMMIwwzDEMMUwxjDHMMgwyTDKMMwwzTDOMUMxRDFFMUYxRzFIMUkxSjFLMUwxTTFOMU8xUDFRMVIxUzFUMVUxVjFXMVgxWTF7MXwxfTF+MX8xgDGBMYIxgzGEMYUxhjGHMYgxiTGKMYsxjDGRMZIxwzHEMcUxxjHHMcgxyTHKMc4xzzJDMkQyRTJGMkcySDJJMkoySzJMMk0yTjJPMlAyUTJSMlMyVDJVMlYyVzJYMlkyWjJ8Mn0yfjJ/MoAygTKCMoMyhDKFMoYyhzKIMokyijKLMowyjTKOMpQyxjLIMskyyjLLMtAy0TNDM0QzRTNGM0czSDNJM0ozSzNMM00zTjNPM1AzUTNSM1MzVDNVM1YzVzNYM1kzWjNbM30zfjN/M4AzgTOCM4MzhDOFM4YzhzOIM4kzijOLM4wzjTOOM5QzyTPKM8szzDPRNEM0RDRFNEY0RzRINEk0SjRLNEw0TTRONE80UDRRNFI0UzRUNFU0VjRXNFg0WTRaNFs0XDR+NH80gDSBNII0gzSENIU0hjSHNIg0iTSKNIs0jDSNNI40jzTSNUI1QzVENUU1RjVHNUg1STVKNUs1TDVNNU41TzVQNVE1UjVTNVQ1VTVWNVc1WDVZNVo1WzVcNV01fzWANYE1gjWDNYQ1hTWGNYc1iDWJNYo1izWMNY01jjWPNcc11zXYNd82QzZENkU2RjZHNkg2STZKNks2TDZNNk42TzZQNlE2UjZTNlQ2VTZWNlc2WDZZNlo2WzZcNl02XjZfNoA2gTaCNoM2hDaFNoY2hzaINok2ijaLNow2jTaONo82kDbBNsI20jbTNtQ21TbYNuA3QTdCN0M3RDdFN0Y3RzdIN0k3SjdLN0w3TTdON083UDdRN1I3UzdUN1U3VjdXN1g3WTdaN1s3XDddN143fzeAN4E3gjeDN4Q3hTeGN4c3iDeJN4o3izeMN403jjePN7w3vTfSN9M31DfVN9Y31zfdOEI4QzhEOEU4RjhHOEg4SThKOEs4TDhNOE44TzhQOFE4UjhTOFQ4VThWOFc4WDhZOFo4WzhcOF04XjhfOH84gDiBOII4gziEOIU4hjiHOIg4iTiKOIs4jDiNOI44jziQOL040zjUONU41jjXOUE5QjlDOUQ5RTlGOUc5SDlJOUo5SzlMOU05TjlPOVA5UTlSOVM5VDlVOVY5VzlYOVk5WjlbOVw5fjl/OYA5gTmCOYM5hDmFOYY5hzmIOYk5ijmLOYw5jTmOOY85kDm7Obw5wznGOcc5zznQOdE50jnTOdQ51TnWOkI6QzpEOkU6RjpHOkg6STpKOks6TDpNOk46TzpQOlE6UjpTOlQ6VTpWOlc6WDpZOn46fzqAOoE6gjqDOoQ6hTqGOoc6iDqJOoo6izqMOo06jjqPOpA6kTqSOrs6vDq9OsE6wjrDOsQ6xTrHOsg60TrTOtQ7QjtDO0Q7RTtGO0c7SDtJO0o7SztMO007TjtPO1A7UTtSO1M7VDtVO1Y7Vzt9O347fzuAO4E7gjuDO4Q7hTuGO4c7iDuJO4o7izuMO407jjuPO5A7kTuSO5M7uju7O7w7wDvBO8I7wzvEO8U7xzvJO8870DxDPEQ8RTxGPEc8SDxJPEo8SzxMPE08TjxPPFA8UTxSPFM8VDxVPFY8fjx/PIA8gTyCPIM8hDyFPIY8hzyIPIk8ijyLPIw8jTyOPI88kDyRPJI8kzyUPLo8uzy8PME8wjzDPMQ8xTzGPMg8yTzKPM09Qz1EPUU9Rj1HPUg9ST1KPUs9TD1NPU49Tz1QPVE9Uj1TPVQ9VT1+PX89gD2BPYI9gz2EPYU9hj2HPYg9iT2KPYs9jD2NPY49jz2QPZE9kj2TPZQ9lT25Pbo9vD3CPcM9xD3FPkQ+RT5GPkc+SD5JPko+Sz5MPk0+Tj5PPlA+UT5SPlM+VD5VPn4+fz6APoE+gj6DPoQ+hT6GPoc+iD6JPoo+iz6MPo0+jj6PPpA+kT6SPpM+lD6VPpY+uD66Prs+wz7EPsU/RD9FP0Y/Rz9IP0k/Sj9LP0w/TT9OP08/UD9RP1I/Uz9xP3I/cz90P3U/dj96P3s/fD99P34/fz+AP4E/gj+DP4Q/hT+GP4c/iD+JP4o/iz+MP40/jj+PP5A/kT+SP5M/lD+VP5Y/tj+3P7o/wz/EP8VAREBFQEZAR0BIQElASkBLQExATUBOQE9AUEBvQHBAcUByQHNAdEB1QHZAd0B4QHlAekB7QHxAfUB+QH9AgECBQIJAg0CEQIVAhkCHQIhAiUCKQItAjECNQI5Aj0CQQJFAkkCTQJRAlUCWQJdArEC5QMRAyUDKQUBBQ0FEQUVBRkFHQUhBSUFKQUtBTEFNQU5BbkFvQXBBcUFyQXNBdEF1QXZBd0F4QXlBekF7QXxBfUF+QX9BgEGBQYJBg0GEQYVBhkGHQYhBiUGKQYtBjEGNQY5Bj0GQQZFBkkGTQZRBlUGWQZdBq0G3QbhByEHJQj5CP0JFQkZCSEJJQkpCS0JMQk1CbUJuQm9CcEJxQnJCc0J0QnVCdkJ3QnhCeUJ6QntCfEJ9Qn5Cf0KAQoFCgkKDQoRChUKGQodCiEKJQopCi0KMQo1CjkKPQpBCkUKSQpNClEKVQpZCl0KpQqpCt0K8QsRCx0M9Q0VDR0NrQ2xDbUNuQ29DcENxQ3JDc0N0Q3VDdkN3Q3hDeUN6Q3tDfEN9Q35Df0OAQ4FDgkODQ4RDhUOGQ4dDiEOJQ4pDi0OMQ41DjkOPQ5BDlEOVQ6ZDp0OoQ7VDuEO5Q7pDu0PGRDxEPUQ+RGpEa0RsRG1EbkRvRHBEcURyRHNEdER1RHZEd0R4RHlEekR7RHxEfUR+RH9EgESBRIJEg0SERIVEhkSHRIhEiUSKRItEjESNRI5Ej0SQRJFEpkSnRKhEtUS3RLhEuUS6RLtExUU5RTpFO0U8RT1FaUVqRWtFbEVtRW5Fb0VwRXFFckVzRXRFdUV2RXdFeEV5RXpFe0V8RX1FfkV/RYBFgUWCRYNFhEWFRYZFh0WIRYlFikWLRYxFjUWORZBFkUWSRZNFpEWlRaZFp0WzRbRFtUW2RbdFuEW5RbpFwkXDRjVGN0Y4RjlGOkY7RjxGaUZqRmtGbEZtRm5Gb0ZwRnFGckZzRnRGdUZ2RndGeEZ5RnpGe0Z8Rn1GfkZ/RoBGgUaCRoNGhEaFRoZGh0aIRolGikaLRoxGj0aQRpFGkkaTRpRGo0akRqVGpkayRrNGtEa1RrZGt0a4RsBGwUcyRzNHNEc1RzZHN0c4RzlHaEdpR2pHa0dsR21HbkdvR3BHcUdyR3NHdEd1R3ZHd0d4R3lHekd7R3xHfUd+R39HgEeBR4JHg0eER4VHhkeHR4hHiUeKR41HjkePR5BHkUeSR5NHlEehR6JHo0ekR6VHpkeuR69HsEexR7JHs0e0R7VHv0gwSDFIMkgzSDRIOEg5SERIRUhnSGhIaUhqSGtIbEhtSG5Ib0hwSHFIckhzSHRIdUh2SHdIeEh5SHpIe0h8SH1Ifkh/SIBIgUiCSINIhEiFSIZIh0iISItIjEiNSI5Ij0iQSJFIkkiTSJRIn0igSKFIokijSKRIpUimSK1IrkivSLBIsUiySLNItkkuSS9JMEkxSTJJN0k4SUBJQUlmSWdJaElpSWpJa0lsSW1JbklvSXBJcUlySXNJdEl1SXZJd0l4SXlJekl7SXxJfUl+SX9JgEmBSYJJg0mESYVJhkmJSYpJi0mMSY1JjkmPSZBJkUmSSZNJnkmfSaBJoUmiSaNJpEmlSapJq0msSa1JrkmvSbBJsUouSi9KMEoxSjJKPko/SmVKZkpnSmhKaUpqSmtKbEptSm5Kb0pwSnFKckpzSnRKdUp2SndKeEp5SnpKe0p8Sn1Kfkp/SoBKgUqCSoNKhEqFSohKiUqKSotKjEqNSo5Kj0qQSpFKkkqTSptKnEqdSp5Kn0qgSqFKokqjSqRKpUqmSqhKqUqqSqtKrEqtSq5Kr0qwSrFKskqzSrRLKkstSy5LL0swSzFLZEtlS2ZLZ0toS2lLaktrS2xLbUtuS29LcEtxS3JLc0t0S3VLdkt3S3hLeUt6S3tLfEt9S35Lf0uAS4FLgkuDS4ZLh0uIS4lLikuLS4xLjUuOS49LkEuRS5hLmUuaS5tLnEudS55Ln0ugS6FLokujS6RLpUumS6dLqEupS6pLq0usS61LrkuvS7BLsUuyS7NLtEu1TClMLEwtTC5ML0wwTDFMZExlTGZMZ0xoTGlMakxrTGxMbUxuTG9McExxTHJMc0x0THVMdkx3THhMeUx6THtMfEx9TH5Mf0yATIFMhEyFTIZMh0yITIlMikyLTI5MlkyXTJhMmUyaTJtMnEydTJ5Mn0ygTKFMokyjTKRMpUymTKdMqEypTKpMq0ysTK1MrkyvTLBMsUyyTLNMtEy2TSpNK00sTS1NLk0vTTBNOk1iTWNNZE1lTWZNZ01oTWlNak1rTWxNbU1uTW9NcE1xTXJNc010TXVNdk13TXhNeU16TXtNfE19TX5NgU2CTYNNhE2FTYZNh02ITY1Njk2PTZBNkU2STZNNlE2VTZZNl02YTZlNmk2bTZxNnU2eTZ9NoE2hTaJNo02kTaVNpk2nTahNqU2qTatNrE2tTa5Nr02wTbFNsk4nTilOKk4rTixOLU4uTi9OME45TjpOYk5jTmROZU5mTmdOaE5pTmpOa05sTm1Obk5vTnBOcU5yTnNOdE51TnZOd054TnlOek57TnxOfU5/ToBOgU6CToNOhE6FToZOiU6KTotOjE6NTo5Oj06QTpFOkk6TTpROlU6WTpdOmE6ZTppOm06cTp1Onk6fTqBOoU6iTqNOpE6lTqZOp06oTqlOqk6rTqxOrU6uTq9OsE8lTydPKE8pTypPK08sTy1PLk8vTzBPM084T2JPY09kT2VPZk9nT2hPaU9qT2tPbE9tT25Pb09wT3FPck9zT3RPdU92T3dPeE95T3pPe098T31Pfk9/T4BPgU+CT4NPhU+GT4dPiE+JT4pPi0+MT41Pjk+PT5BPkU+ST5NPlE+VT5ZPl0+YT5lPmk+bT5xPnU+eT59PoE+hT6JPo0+kT6VPpk+nT6hPqU+qT6tPrE+tT65QJlAnUChQKVAqUCtQLFAtUC5QL1AwUDFQMlAzUDRQNVA2UDdQYVBiUGNQZFBlUGZQZ1BoUGlQalBrUGxQbVBuUG9QcFByUHNQdFB1UHZQd1B4UHlQelB7UHxQfVB+UH9QgFCBUIJQg1CEUIVQhlCHUIhQiVCKUItQjFCNUI5Qj1CQUJFQklCTUJRQlVCWUJdQmFCZUJpQm1CcUJ1QnlCfUKBQoVCiUKNQpFClUKZQp1CoUKlQqlCrUSNRJFElUSZRJ1EoUSlRKlErUSxRLVEuUS9RMFExUTJRM1E0UTVRNlE3UWBRYVFiUWNRZFFlUWZRZ1FoUWlRalFrUWxRbVFwUXFReVF6UXtRfFF9UX5Rf1GAUYFRglGDUYRRhVGGUYdRiFGJUYpRi1GMUY1RjlGPUZBRkVGSUZNRlFGVUZZRl1GYUZlRmlGbUZxRnVGeUZ9RoFGhUaJRo1GkUaVRplGnUahSIlIjUiRSJVImUidSKFIpUipSK1IsUi1SLlIvUjBSMVIyUjNSNFI1UjZSN1JgUmFSYlJjUmRSZVJmUmdSaFJpUnhSeVJ6UntSfFJ9Un5Sf1KAUoFSglKDUoRShVKGUodSiFKJUopSi1KMUo1SjlKPUpBSkVKSUpNSlFKVUpZSl1KYUplSmlKbUpxSnVKeUp9SoFKhUqJSo1KkUqVSplKsUq5Sr1MgUyFTIlMjUyRTJVMmUydTKFMpUypTK1MsUy1TLlMvUzBTMVMyUzNTNFM1UzZTN1NeU19TYFNhU2JTY1NkU2VTZlNuU29Tc1N1U3ZTd1N4U3lTelN7U3xTfVN+U39TgFOBU4JTg1OEU4VThlOHU4hTiVOKU4tTjFONU45Tj1OQU5FTklOTU5RTlVOWU5dTmFOZU5pTm1OcU51TnlOfU6BToVOiU6ZTp1OqU6tTrFOtVB9UIFQhVCJUI1QkVCVUJlQnVChUKVQqVCtULFQtVC5UL1QwVDFUMlQzVDRUNVQ2VDdUXVReVGJUY1RkVGVUb1RwVHFUc1R0VHVUdlR3VHhUeVR6VHtUfFR9VH5Uf1SAVIFUglSDVIRUhVSGVIdUiFSJVIpUi1SMVI1UjlSPVJBUkVSSVJNUlFSVVJZUl1SYVJlUmlSbVJxUnVSeVJ9UoFSjVKRUqVSqVR1VHlUfVSBVIVUiVSNVJFUlVSZVJ1UoVSlVKlUrVSxVLVUuVS9VMFUxVTJVM1U0VTVVWVVaVVtVXFVpVWtVbFVtVW5Vb1VwVXFVclVzVXRVdVV2VXpVe1V8VX1VflV/VYBVgVWCVYNVhFWFVYZVh1WIVYlVilWLVYxVjVWOVY9VkFWRVZJVk1WUVZVVllWXVZhVmVWaVZ9VoFWmVh1WHlYfViBWIVYiViNWJFYlViZWJ1YoVilWKlYrVixWLVYuVi9WMFYxVjJWM1Y0VjVWWFZZVlpWW1ZhVmdWalZrVmxWbVZuVm9WcFZxVnJWc1Z0VnVWeFZ5VnpWe1Z8Vn1WflZ/VoBWgVaCVoNWhFaFVoZWh1aIVolWilaLVoxWjVaOVo9WkFaRVpJWk1aUVpVWllaXVphWmVabVp1WpFcbVxxXHVceVx9XIFchVyJXI1ckVyVXJlcnVyhXKVcqVytXLFctVy5XL1cwVzFXMlczVzRXVVdWV1dXWFdZV1pXYFdhV2NXZFdlV2ZXZ1dpV2pXa1duV29XcFdxV3VXdld3V3hXeVd6V3tXfFd9V35Xf1eAV4FXgleDV4RXhVeGV4dXiFeJV4pXi1eMV41XjlePV5BXkVeSV5NXlFeVV5ZXl1eYV5lYG1gcWB1YHlgfWCBYIVgiWCNYJFglWCZYJ1goWClYKlgrWCxYLVguWC9YMFgxWDJYM1g0WFRYVVhWWFdYWFhcWF1YXlhhWGJYY1hkWGVYbFhtWG5YclhzWHRYdVh2WHdYeFh5WHpYe1h8WH1Yflh/WIBYgViCWINYhFiFWIZYh1iIWIlYiliLWIxYjViOWI9YkFiRWJJYk1iUWJVYlliXWJxYnVkaWRtZHFkdWR5ZH1kgWSFZIlkjWSRZJVkmWSdZKFkpWSpZK1ksWS1ZLlkvWTBZMVkyWTNZNFk2WVVZVllXWVhZWVlaWV1ZXllfWWBZYVliWWhZaVlqWWtZbllvWXBZcVlyWXNZdFl1WXZZd1l4WXlZell7WXxZfVl+WX9ZgFmBWYJZg1mEWYVZhlmHWYhZiVmKWYtZjFmNWY5Zj1mQWZFZklmTWZRZlVmZWhpaG1ocWh1aHlofWiBaIVoiWiNaJFolWiZaJ1ooWilaKlorWixaLVouWi9aMFoxWjJaM1o0WjVaNlo3WlNaVFpVWlZaV1pYWllaWlpbWlxaXVpeWl9aYFpjWmVaZlpnWmhaaVpsWm1ablpvWnBacVpyWnNadFp1WnZad1p4Wnlaelp7WnxafVp+Wn9agFqBWoJag1qEWoVahlqHWohaiVqKWotajFqNWo5aj1qQWpFaklsaWxtbHFsdWx5bH1sgWyFbIlsjWyRbJVsmWydbKFspWypbK1ssWy1bLlsvWzBbMVsyWzNbUFtRW1JbU1tUW1VbVltXW1hbWVtaW1tbXFtdW15bX1tgW2FbYltjW2RbZVtmW2dbaFtpW2pba1tsW21bbltvW3BbcVtyW3NbdFt1W3Zbd1t4W3lbelt7W3xbfVt+W39bgFuBW4Jbg1uEW4VbhluHW4hbiVuKW4tbjFuNW45bj1uRXBhcGVwaXBtcHFwdXB5cH1wgXCFcIlwjXCRcJVwmXCdcKFwpXCpcK1wsXC1cLlwvXDBcMVwyXDVcNlxNXE5cT1xQXFFcUlxTXFRcVVxWXFdcWFxZXFpcW1xcXF1cXlxfXGBcYVxiXGNcZFxlXGZcZ1xoXGlcalxrXGxcbVxuXG9ccFxxXHJcc1x0XHVcdlx3XHhceVx6XHtcfFx9XH5cf1yAXIFcglyDXIRchVyGXIdciFyJXIpci1yMXI1dFV0WXRddGF0ZXRpdG10cXR1dHl0fXSBdIV0iXSNdJF0lXSZdJ10oXSldKl0rXSxdLV0uXS9dMV0zXU1dTl1PXVBdUV1SXVNdVF1VXVZdV11YXVldWl1bXVxdXV1eXV9dYF1hXWJdY11kXWVdZl1nXWhdaV1qXWtdbF1tXW5db11wXXFdcl1zXXRddV12XXddeF15XXpde118XX1dfl1/XYBdgV2CXYNdhF2FXYZdh12IXhZeF14YXhleGl4bXhxeHV4eXh9eIF4hXiJeI14kXiVeJl4nXiheKl4rXixeLV4uXi9eMF4xXjJeSF5JXkpeTF5NXk5eT15QXlFeUl5TXlReVV5WXldeWF5ZXlpeW15cXl1eXl5fXmBeYV5iXmNeZF5lXmZeZ15oXmleal5rXmxebV5uXm9ecF5xXnJec150XnVedl53XnheeV56XntefF59Xn5ef16AXoFegl6DXoRehV6LXxJfFF8VXxZfF18YXxlfGl8bXxxfHV8eXx9fIF8hXyJfI18kXyVfJl8oXylfKl8rXyxfLV8uXy9fMF9EX0ZfR19KX0tfTF9NX05fT19QX1FfUl9TX1RfVV9WX1dfWF9ZX1pfW19cX11fXl9fX2BfYV9iX2NfZF9lX2ZfZ19oX2lfal9rX2xfbV9uX29fcF9xX3Jfc190X3Vfdl93X3hfeV96X3tffF99X35ff1+AX4Zfh2AGYBNgFGAVYBZgF2AYYBlgGmAbYBxgHWAeYB9gIGAhYCJgI2AkYCVgJ2AoYClgKmArYCxgLWAuYEJgRGBMYE1gTmBPYFBgUWBSYFNgVGBVYFZgV2BYYFlgWmBbYFxgXWBeYF9gYGBhYGJgY2BkYGVgZmBnYGhgaWBqYGtgbGBtYG5gb2BwYHFgcmBzYHRgdWB2YHdgeGB5YIJgg2EHYRFhEmETYRRhFWEWYRdhGGEZYRphG2EcYR1hHmEfYSBhIWEmYSdhKGEpYSphQGFFYUdhSmFLYUxhTWFOYU9hUGFRYVJhU2FUYVVhVmFXYVhhWWFaYVthXGFdYV5hX2FgYWFhYmFjYWRhZWFmYWdhaGFpYWpha2FsYW1hbmFvYXBhcWFyYXNhdGF8YX1iCGIJYhBiEWISYhNiFGIVYhZiF2IYYhliGmIbYhxiHWIeYiViJmInYihiKWI+YkRiRWJJYkpiS2JMYk1iTmJPYlBiUWJSYlNiVGJVYlZiV2JYYlliWmJbYlxiXWJeYl9iYGJhYmJiY2JkYmViZmJnYmhiaWJqYmtibGJtYm5ib2JwYnFieGJ5YwZjB2MNYw5jD2MQYxFjEmMTYxRjFWMWYxdjGGMZYxpjG2McYyJjI2MkYz9jQWNCY0VjRmNHY0hjSWNKY0tjTGNNY05jT2NQY1FjUmNTY1RjVWNWY1djWGNZY1pjW2NcY11jXmNfY2BjYWNiY2NjZGNlY2ZjZ2NoY2ljamNrY2xjbWNvY3FjdGQFZAZkB2QIZAlkC2QMZA1kDmQPZBBkEWQSZBNkFGQVZBZkF2QYZBlkGmQbZCFkImQjZCxkPGQ9ZD5kP2RBZEJkQ2REZEVkRmRHZEhkSWRKZEtkTGRNZE5kT2RQZFFkUmRTZFRkVWRWZFdkWGRZZFpkW2RcZF1kXmRfZGBkYWRiZGNkZGRlZGZkZ2RoZGlkamRrZGxkbmRvZHBkcWUEZQVlBmUHZQhlCWUKZQtlDGUNZQ5lD2UQZRFlEmUTZRRlFWUWZRdlGGUZZRplHWUfZSBlImUoZSllOWU6ZTtlPGU+ZT9lQGVBZUJlQ2VEZUVlRmVHZUhlSWVKZUtlTGVNZU5lT2VQZVFlUmVTZVRlVWVWZVdlWGVZZVplW2VcZV1lXmVfZWBlYWViZWNlZGVlZWZlZ2VoZWlla2VsZW1mBmYHZghmCWYKZgtmDGYNZg5mD2YQZhFmEmYTZhRmFWYWZhdmGGYZZhtmIGYhZiZmJ2YoZi9mOGY5ZjpmPGY9Zj5mP2ZAZkFmQmZDZkRmRWZGZkdmSGZJZkpmS2ZMZk1mTmZPZlBmUWZSZlNmVGZVZlZmV2ZYZllmWmZbZlxmXWZeZl9mYGZhZmJmY2ZkZmVmZmZnZmhmaWcBZwNnBGcFZwZnB2cIZwlnCmcLZwxnDWcOZw9nEGcRZxJnE2cUZxVnFmcXZxhnHGcdZx5nI2ckZyVnK2csZy1nNWc2ZzlnOmc9Zz5nP2dAZ0FnQmdDZ0RnRWdGZ0dnSGdJZ0pnS2dMZ01nTmdPZ1BnUWdSZ1NnVGdVZ1ZnV2dYZ1lnWmdbZ1xnXWdeZ19nYGdhZ2JnY2gAaAFoBWgGaAdoCGgJaApoC2gMaA1oDmgPaBBoEWgSaBNoFGgVaBZoF2gYaBloHGgdaB5oIWgiaCNoJGglaDNoNGg1aDZoN2g4aDloO2g8aD1oPmg/aEBoQWhDaERoRWhGaEdoSGhJaEpoS2hMaE1oTmhPaFBoUWhSaFNoVGhVaFZoV2hYaFloWmhbaFxoXWheaQNpBGkFaQZpB2kIaQlpCmkLaQxpDWkOaQ9pEWkVaRdpGmkfaSBpIWkiaSNpJGkwaTFpMmkzaTRpNWk6aTtpPGk9aT5pP2lAaUFpQmlDaURpRWlGaUdpSGlJaUppS2lMaU1pTmlPaVBpUWlSaVNpVGlVaVZpV2lYagRqBWoGagdqCGoLag1qD2oQahFqE2oYahlqHWoeah9qIGohaiJqI2ouai9qMGo3ajlqOmo7ajxqPWo+aj9qQGpBakJqQ2pEakVqRmpHakhqSWpKaktqTGpNalFrBGsNaw5rD2sRaxNrFGsVaxZrG2scax1rHmsfayBrMWs0azZrN2s4azlrOms7azxrPWs+az9rQGtBa0JrQ2tEa0VrTGwLbAxsDmwPbBJsE2wZbBpsG2wcbB1sHmwubDFsM2w0bDVsNmw3bDhsOWw6bDtsPG0JbRZtF20YbRltGm0bbSptMG0xbTJtM24Kbg5uFG4VbhZuF24YbhluJ24tbi5uL240bwhvDW8QbxFvEm8TbxRvFW8WbxxvKXALcAxwDXAOcA9wEHARcBJwE3AUcBlxCXELcQxxDXEOcQ9xEHERcRZxGXEecghyCXIKcgtyDHINcg5yD3MKcws=')
  const land = []
  for (let i=0; i<samples.length; i+=2) {
    const y=samples.charCodeAt(i), x=samples.charCodeAt(i+1), lat=(y+.5)*1.5-90
    const n=Math.max(1,Math.round(240*Math.cos(lat*radians)))
    land.push(point((x+.5+(y%2)*.5)*360/n-180,lat))
  }
  const grid=[]
  for (let lon=-180; lon<180; lon+=20) grid.push(Array.from({length:91},(_,n)=>point(lon,n*2-90)))
  for (let lat=-80; lat<=80; lat+=20) grid.push(Array.from({length:181},(_,n)=>point(n*2-180,lat)))
  const xyz=pins.map(pin=>point(+pin.dataset.lon,+pin.dataset.lat))
  let lon=0,lat=0, frame=0, active=''
  // Repaint at the current orientation without reselecting a film.
  window.addEventListener('aisle-themechange', paint)
  function paint(){
    const s=Math.sin(lon*radians), c=Math.cos(lon*radians)
    const a=Math.sin(lat*radians), b=Math.cos(lat*radians)
    const project=([x,y,z])=>{
      const d=x*s+z*c
      return [360+315*(x*c-z*s),360-315*(y*b-d*a),d*b+y*a]
    }
    if(!ctx)return
    ctx.clearRect(0,0,720,720)
    const dark=document.documentElement.dataset.theme==='dark' && document.body.classList.contains('edition-a')
    const wash=ctx.createRadialGradient(262,180,36,328,302,395)
    wash.addColorStop(0,dark?'#263b4a':'#fdfbf6')
    wash.addColorStop(.73,dark?'#101d2a':'#efeee7')
    wash.addColorStop(1,dark?'#080c12':'#cec9bf')
    ctx.fillStyle=wash
    ctx.strokeStyle=dark?'#7898ac':'#534738'
    ctx.lineWidth=1.3
    ctx.beginPath();ctx.arc(360,360,315,0,2*Math.PI);ctx.fill();ctx.stroke()
    ctx.beginPath()
    for(let i=0;i<120;i++){
      const t=i*3*radians,u=Math.sin(t),v=Math.cos(t),r=i%10===0?355:i%5===0?344:337
      ctx.moveTo(360+331*u,360+331*v)
      ctx.lineTo(360+r*u,360+r*v)
    }
    ctx.strokeStyle=dark?'#688092':'#8c867a';ctx.stroke()
    ctx.beginPath()
    for(const curve of grid){
      let on=false
      for(const p of curve){
        const [x,y,z]=project(p)
        if(z>0)on?ctx.lineTo(x,y):ctx.moveTo(x,y)
        on=z>0
      }
    }
    ctx.lineWidth=1
    ctx.strokeStyle=dark?'#95bfd24f':'#6459435e'
    ctx.stroke()
    ctx.beginPath()
    for(const p of land){
      const [x,y,z]=project(p)
      if(z<=0) continue
      const r=2.54*Math.sqrt(z)
      ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,2*Math.PI)
    }
    if(dark){
      const dots=ctx.createLinearGradient(165,100,520,640)
      dots.addColorStop(0,'#f5f3e9')
      dots.addColorStop(.6,'#b3ccdb')
      dots.addColorStop(1,'#7495ad')
      ctx.fillStyle=dots
    }else ctx.fillStyle='#393631'
    ctx.fill()
    for(const [i,pin] of pins.entries()){
      const [x,y,z]=project(xyz[i])
      pin.hidden=z<.08
      pin.style.left=x/7.2+'%'
      pin.style.top=y/7.2+'%'
    }
  }
  const still=window.matchMedia('(prefers-reduced-motion: reduce)')
  function rotate(nextLon,nextLat,animated){
    cancelAnimationFrame(frame)
    const delta=nextLon-lon
    const dl=delta-360*Math.round(delta/360)
    if(!animated||still.matches){lon=nextLon;lat=nextLat;paint();return}
    const start=performance.now(), x=lon, y=lat
    function step(t){
      const p=Math.min(1,(t-start)/740)
      const k=p*p*(3-2*p)
      lon=x+dl*k;lat=y+(nextLat-y)*k
      paint()
      if(p<1)frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
  }
  function sync(animated=true){
    const selected=cards.find(f=>f.getAttribute('aria-pressed')==='true')
    const pin=pins.find(p=>p.dataset.pin===selected?.dataset.region)
    if(!pin)return
    document.querySelector('.bf-region strong').textContent=pin.title
    if(active===pin.dataset.pin)return
    active=pin.dataset.pin
    rotate(+pin.dataset.lon-11,+pin.dataset.lat*.55,animated)
  }
  let drag
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return
    cancelAnimationFrame(frame)
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,lon}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return
    active=''
    lon=drag.lon-(e.clientX-drag.x)*180/canvas.clientWidth
    paint()
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})

  // A link from a contributor opens their exact recording, including in a
  // standalone export. The play control stays available when autoplay is denied.
  const requested = new URLSearchParams(location.search).get('film')
  const selected = cards.find(card => card.dataset.film === requested)
  inspect(selected || cards[0], false)
  if (selected) {
    playFilm()
    requestAnimationFrame(revealPlayer)
  }
})()
