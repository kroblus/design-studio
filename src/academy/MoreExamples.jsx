import React, { useState } from 'react'
import { contexts } from './contexts'
import { Segments, Quote } from './UIKit'

export default function MoreExamples({ term }) {
  const [scene, context] = useState(0)
  const choices = contexts[term.cn] || []
  if (!choices.length) return null
  return (
    <>
      <h4>换个使用场景</h4>
      <Segments labels={choices.map(([s]) => s)} value={scene} choose={context} aria="更多语境" />
      <Quote term={{ ...term, paragraph: choices[scene][1] }} />
    </>
  )
}
