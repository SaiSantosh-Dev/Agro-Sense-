const About = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-agro-green-800 mb-4">
          About Agro Sense
        </h1>
        <p className="text-xl text-gray-600">
          Empowering farmers with intelligent crop recommendations
        </p>
      </div>

      <div className="space-y-8">
        <section className="card">
          <h2 className="text-2xl font-semibold text-agro-green-700 mb-4">Our Mission</h2>
          <p className="text-gray-700 leading-relaxed">
            Agro Sense is dedicated to revolutionizing agriculture through the power of artificial intelligence. 
            Our mission is to help farmers make informed decisions about crop selection by leveraging advanced 
            machine learning algorithms that analyze soil composition, climate conditions, and environmental factors.
          </p>
        </section>

        <section className="card">
          <h2 className="text-2xl font-semibold text-agro-green-700 mb-4">Our Vision</h2>
          <p className="text-gray-700 leading-relaxed">
            We envision a future where every farmer has access to data-driven insights that maximize yield, 
            reduce waste, and promote sustainable agricultural practices. By combining cutting-edge technology 
            with agricultural expertise, we aim to create a more efficient and productive farming ecosystem.
          </p>
        </section>

        <section className="card">
          <h2 className="text-2xl font-semibold text-agro-green-700 mb-4">How It Works</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Agro Sense uses a sophisticated Random Forest machine learning model trained on extensive 
            agricultural datasets. When you provide information about your soil and climate conditions, 
            our system analyzes:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
            <li><strong>Nitrogen (N):</strong> Essential for plant growth and leaf development</li>
            <li><strong>Phosphorus (P):</strong> Critical for root development and energy transfer</li>
            <li><strong>Potassium (K):</strong> Important for water regulation and disease resistance</li>
            <li><strong>Temperature:</strong> Affects plant growth rates and crop suitability</li>
            <li><strong>Humidity:</strong> Influences water availability and disease risk</li>
            <li><strong>pH Level:</strong> Determines nutrient availability in soil</li>
            <li><strong>Rainfall:</strong> Key factor in water availability for crops</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mt-4">
            Based on this comprehensive analysis, our AI model recommends the most suitable crops for your 
            specific conditions, helping you optimize your agricultural output.
          </p>
        </section>

        <section className="card">
          <h2 className="text-2xl font-semibold text-agro-green-700 mb-4">Technology</h2>
          <p className="text-gray-700 leading-relaxed">
            Built with modern web technologies, Agro Sense combines a robust Python Flask backend with 
            a responsive React frontend. Our machine learning model utilizes scikit-learn's Random Forest 
            algorithm, which excels at handling complex, multi-dimensional agricultural data to provide 
            accurate predictions.
          </p>
        </section>
      </div>
    </div>
  )
}

export default About
