const steps = [
  { num: 1, label: 'Upload' },
  { num: 2, label: 'Extract' },
  { num: 3, label: 'Analyze' },
  { num: 4, label: 'Research' },
  { num: 5, label: 'Simplify' },
]

export default function Pipeline() {
  return (
    <div className="pipeline">
      {steps.map((step) => (
        <div className="pipeline-step" key={step.num}>
          <span className="icon">[{step.num}]</span> {step.label}
        </div>
      ))}
    </div>
  )
}
