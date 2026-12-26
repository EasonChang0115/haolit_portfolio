import type { Metadata } from 'next'
import AnimatedText from '@/components/AnimatedText'
import { Article, FeaturedArticle } from '@/components/ArticleCards'
import Layout from '@/components/Layout'
import TransitionEffect from '@/components/TransitionEffect'
import blog1 from '../../../public/images/articles/pagination component in reactjs.jpg'
import blog2 from '../../../public/images/articles/create loading screen in react js.jpg'
import blog3 from '../../../public/images/articles/form validation in reactjs using custom react hook.png'
import blog4 from '../../../public/images/articles/smooth scrolling in reactjs.png'
import blog5 from '../../../public/images/articles/create modal component in react using react portals.png'
import blog6 from '../../../public/images/articles/todo list app built using react redux and framer motion.png'
import blog7 from '../../../public/images/articles/What is Redux with easy explanation.png'
import blog8 from '../../../public/images/articles/What is higher order component in React.jpg'

export const metadata: Metadata = {
  title: 'HAO Lit | Articles',
  description:
    'HAO Lit 是位於台灣的全端網站開發工程師，熱衷於構建優秀的應用程式或網頁來改善周圍人的生活。為個人和小型企業、大型企業公司等客戶創造價值。',
}

export default function Articles() {
  return (
    <>
      <TransitionEffect />
      <main className="dark:text-light mb-16 flex w-full flex-col items-center justify-center overflow-hidden">
        <Layout className="pt-16">
          <AnimatedText
            text="Words Can Change the World!"
            className="xs:text-4xl! mb-16 text-8xl! leading-tight! sm:mb-8 sm:text-6xl! lg:text-7xl!"
          />

          <ul className="grid grid-cols-2 gap-16 md:grid-cols-1 md:gap-y-16 lg:gap-8">
            <FeaturedArticle
              img={blog1}
              title="build a custom pagination component in reactjs from scratch"
              time="9 min read"
              summary="Learn how to build a custom pagination component in ReactJS from scratch. Follow this 
              step-by-step guide to integrate Pagination component in your ReactJS project."
              link="https://devdreaming.com/blogs/create-pagination-component-reactjs"
            />

            <FeaturedArticle
              img={blog2}
              title="creating stunning loading screens in react: Build 3 types of loading screens"
              time="10 min read"
              summary="Learn how to create stunning loading screens in React with 3 different methods. 
              Discover how to use React-Loading, React-Lottie & build a custom loading screen. Improve the 
              user experience."
              link="https://devdreaming.com/blogs/create-3-different-types-of-loading-screens-in-react"
            />
          </ul>

          <h2 className="my-16 mt-32 w-full text-center text-4xl font-bold">All Articles</h2>

          <ul className="relative flex flex-col items-center">
            <Article
              title="form validation in reactjs: build a reusable custom hook for inputs and error handling"
              img={blog3}
              date="January 27, 2023"
              link="https://devdreaming.com/blogs/react-form-validation-custom-hook"
            />
            <Article
              title="silky smooth scrolling in reactjs: a step-by-step guide for react developers"
              img={blog4}
              date="January 30, 2023"
              link="https://devdreaming.com/blogs/smooth-scrolling-in-react-js"
            />
            <Article
              title="creating an efficient modal component in react using hooks and portals"
              img={blog5}
              date="January 29, 2023"
              link="https://devdreaming.com/blogs/create-efficient-modal-react-portals"
            />
            <Article
              title="build a fabulous todo list app with react, redux and framer-motion"
              img={blog6}
              date="January 28, 2023"
              link="https://devdreaming.com/blogs/build-react-redux-framer-motion-todo-app"
            />
            <Article
              title="redux simplified: a beginner's guide for web developers"
              img={blog7}
              date="January 31, 2023"
              link="https://devdreaming.com/blogs/redux-simply-explained"
            />
            <Article
              title="what is higher order component (hoc) in react?"
              date="January 4, 2023"
              img={blog8}
              link="https://devdreaming.com/blogs/higher-order-component-hoc-react"
            />
          </ul>
        </Layout>
      </main>
    </>
  )
}
