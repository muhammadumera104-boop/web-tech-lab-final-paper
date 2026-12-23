import SubjectCards from '../components/SubjectCards.jsx'

export default function SubjectsPage({ tasks }) {
  return (
    <>
      <p className="page-note">Choose a subject to see only its tasks.</p>
      <SubjectCards tasks={tasks} />
    </>
  )
}
