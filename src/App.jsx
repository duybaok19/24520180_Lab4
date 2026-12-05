import {
  Routes,
  Route,
  Navigate,
  NavLink,
} from 'react-router';

import { PEOPLE } from './data/people';
import PeopleLayout from './people/PeopleLayout';
import PersonDetail from './people/PersonDetail';
import NotFound from './people/NotFound';
import SimpleForm from './form/SimpleForm';
import ForumChannels from './forum/ForumChannels';
import PhotoGalleryLayout from './gallery/PhotoGalleryLayout';
import { SwipeDeck } from './swipe/SwipeDeck';

import './people/people.css';
import './forum/forum.css';

function App() {
  return (
    <>
      <nav aria-label="Main">
        <NavLink to="/people">
          People
        </NavLink>

        <NavLink to="/form">
          Form
        </NavLink>

        <NavLink to="/forum">
          Forum
        </NavLink>

        <NavLink to="/gallery">
          Gallery
        </NavLink>

        <NavLink to="/swipe">
          Swipe
        </NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/people" replace />} />

        <Route path="/people" element={<PeopleLayout people={PEOPLE} />}>
          <Route
            index
            element={<p>Chọn một người ở danh sách bên trái.</p>}
          />

          <Route
            path=":id"
            element={<PersonDetail people={PEOPLE} />}
          />
        </Route>

        <Route path="/form" element={<SimpleForm />} />

        <Route path="/forum" element={<ForumChannels />} />

        <Route path="/gallery" element={<PhotoGalleryLayout />} />

        <Route path="/swipe" element={<SwipeDeck />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;



